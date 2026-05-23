'use client';
import { useEffect, useState } from 'react';

export default function RealPriceDashboard() {
  const [trades, setTrades] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('전체');
  const [loading, setLoading] = useState(true);
  const [targetDate, setTargetDate] = useState('');

  useEffect(() => {
    fetch('/api/real-price')
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          setTrades(resData.data);
          setTargetDate(resData.targetDate);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const regions = ['전체', '강북구', '성북구', '노원구', '동대문구', '종로구', '서대문구', '중구', '마포구'];

  const filteredTrades = trades.filter(trade => {
    const matchesSearch = trade.아파트명.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion = selectedRegion === '전체' || trade.지역 === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  return (
    <div style={{ padding: '30px', fontFamily: 'sans-serif', maxWidth: '1400px', margin: '0 auto', backgroundColor: '#F9FAFB', minHeight: '100vh' }}>
      <header style={{ marginBottom: '30px', paddingBottom: '20px', borderBottom: '1px solid #E5E7EB' }}>
        <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#111827' }}>?? 맞춤형 부동산 실거래 정보 모니터링</h1>
        <p style={{ color: '#4B5563', marginTop: '6px' }}>
          조건: 20평대 매매 · 건축 2000년 이후 · 1층 제외 · 전용 50~70㎡ 
          {targetDate && <strong style={{ color: '#2563EB', marginLeft: '8px' }}>({targetDate}부터 자동 조회 중)</strong>}
        </p>
      </header>

      <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
        <select
          value={selectedRegion}
          onChange={(e) => setSelectedRegion(e.target.value)}
          style={{ padding: '12px', borderRadius: '8px', border: '1px solid #D1D5DB', backgroundColor: '#fff', fontSize: '15px' }}
        >
          {regions.map(r => <option key={r} value={r}>{r === '전체' ? '서울 전체 자치구' : r}</option>)}
        </select>

        <input
          type="text"
          placeholder="결과 리스트 내 아파트명 실시간 검색..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '15px' }}
        />
        
        <div style={{ display: 'flex', alignItems: 'center', padding: '0 15px', backgroundColor: '#E0F2FE', color: '#0369A1', borderRadius: '8px', fontWeight: '600' }}>
          검색결과: {filteredTrades.length} 세대
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px', color: '#6B7280' }}>D1 데이터 동기화 파싱 중...</div>
      ) : (
        <div style={{ overflowX: 'auto', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', backgroundColor: '#fff' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: '#F3F4F6' }}>
              <tr>
                <th style={{ padding: '14px 20px', color: '#374151' }}>체결일</th>
                <th style={{ padding: '14px 20px', color: '#374151' }}>지역</th>
                <th style={{ padding: '14px 20px', color: '#374151' }}>아파트명</th>
                <th style={{ padding: '14px 20px', color: '#374151', textAlign: 'center' }}>건축년도</th>
                <th style={{ padding: '14px 20px', color: '#374151', textAlign: 'center' }}>전용면적</th>
                <th style={{ padding: '14px 20px', color: '#374151', textAlign: 'center' }}>층수</th>
                <th style={{ padding: '14px 20px', color: '#374151', textAlign: 'center' }}>총 세대수</th>
                <th style={{ padding: '14px 20px', color: '#374151', textAlign: 'right' }}>거래금액(억)</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrades.map((trade) => (
                <tr key={trade.id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                  <td style={{ padding: '16px 20px', fontWeight: '600' }}>{trade.체결일}</td>
                  <td style={{ padding: '16px 20px', color: '#4B5563' }}>{trade.지역}</td>
                  <td style={{ padding: '16px 20px', fontWeight: '700', color: '#1F2937' }}>
                    {trade.아파트명}
                    {trade.해제여부 && trade.해제여부.trim() !== '' && (
                      <span style={{ marginLeft: '6px', fontSize: '11px', padding: '2px 6px', backgroundColor: '#FEE2E2', color: '#EF4444', borderRadius: '4px' }}>{trade.해제여부}</span>
                    )}
                  </td>
                  <td style={{ padding: '16px 20px', textAlign: 'center', color: '#6B7280' }}>{trade.건축년도}년</td>
                  <td style={{ padding: '16px 20px', textAlign: 'center' }}>{trade.전용면적}㎡</td>
                  <td style={{ padding: '16px 20px', textAlign: 'center' }}>{trade.층수}층</td>
                  <td style={{ padding: '16px 20px', textAlign: 'center', color: '#6B7280' }}>{trade.세대수 ? `${Number(trade.세대수).toLocaleString()}세대` : '-'}</td>
                  <td style={{ padding: '16px 20px', fontWeight: '800', color: '#2563EB', textAlign: 'right' }}>
                    {(trade.거래금액 / 10000).toFixed(2)}억
                    <span style={{ fontSize: '11px', color: '#9CA3AF', fontWeight: '400', marginLeft: '5px' }}>({trade.거래금액.toLocaleString()})</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}