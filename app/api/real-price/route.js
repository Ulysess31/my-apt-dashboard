import { NextResponse } from 'next/server';

export const runtime = 'edge'; // 초고속 엣지 런타임 적용

export async function GET(request) {
  try {
    // 오늘 기준 "전달 1일" 동적 계산 (예: 오늘이 5월이면 4월 1일 산출)
    const now = new Date();
    const previousMonthFirstDay = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const startDateStr = previousMonthFirstDay.toISOString().slice(0, 10);

    // 선생님의 실제 실무 필터링 SQL 문 매핑
    const query = `
      SELECT 
        A.id, A.생성일자, A.지역, A.건축년도, A.아파트명, A.전용면적, 
        A.평형범위, A.체결일, A.거래금액, A.층수, B.세대수, A.해제여부
      FROM APT_REAL_PRICE2 A
      LEFT JOIN APT_INFO B 
        ON A.법정동코드 = B.법정동코드
        AND (A.도로명주소 = B.도로명주소 OR A.아파트명 = B.단지명)
        AND B.분양형태 <> '임대'
      WHERE 1=1
        AND A.체결일 >= ?             
        AND A.건축년도 >= 2000
        AND A.평형범위 = '20평대'
        AND A.구분 = '매매'
        AND A.해제여부 <> '직거래'
        AND A.층수 <> 1
        AND A.전용면적 BETWEEN 50 AND 70
      ORDER BY 
        A.체결일 DESC, 
        A.거래금액 ASC, 
        A.건축년도 DESC, 
        A.평형범위 ASC, 
        A.아파트명 ASC
      LIMIT 2000;
    `;

    // Vercel이 Cloudflare D1 DB 인프라에 직접 안전하게 질의 수행
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${process.env.CF_ACCOUNT_ID}/d1/database/${process.env.CF_DATABASE_ID}/query`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.CF_API_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          sql: query,
          params: [startDateStr]
        })
      }
    );

    const responseData = await response.json();
    
    if (!responseData.success) {
      throw new Error(responseData.errors?.[0]?.message || "D1 DB Connection Error Failed.");
    }

    const rows = responseData.result[0].results;
    return NextResponse.json({ success: true, data: rows, targetDate: startDateStr });

  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}