/**
 * 화면 카운터용 표시 포맷터.
 *  - 0 → "0"
 *  - 0 < n < 1 → "0.X" (사원 1명 시 0.1씩 누적되는 초기 시각화)
 *  - n ≥ 1 → formatApprovals(floor(n))
 *
 * 부동소수점 누적으로 인한 ".30000000000000004" 같은 노이즈를 차단한다.
 */
export function formatApprovalDisplay(n: number): string {
  if (n < 1) {
    if (n <= 0) return "0";
    return (Math.floor(n * 10) / 10).toFixed(1);
  }
  return formatApprovals(Math.floor(n));
}

/**
 * 큰 숫자를 한국어 단위로 표시. spec.md 불변 규칙 "한국어 표시" 일관 포맷.
 *
 * - 9,999 이하 → 쉼표 구분 ("1,234")
 * - 1만 이상 1억 미만 → "1.23만"
 * - 1억 이상 1조 미만 → "1.23억"
 * - 1조 이상 → "1.23조"
 */
export function formatApprovals(n: number): string {
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);

  if (abs < 10_000) {
    return sign + Math.floor(abs).toLocaleString("ko-KR");
  }
  if (abs < 100_000_000) {
    return sign + stripTrailing(floorTo2(abs / 10_000)) + "만";
  }
  if (abs < 1_000_000_000_000) {
    return sign + stripTrailing(floorTo2(abs / 100_000_000)) + "억";
  }
  return sign + stripTrailing(floorTo2(abs / 1_000_000_000_000)) + "조";
}

// 반올림 대신 floor — "9999.99억"이 "1조"로 부풀려지지 않도록.
function floorTo2(n: number): string {
  return (Math.floor(n * 100) / 100).toFixed(2);
}

function stripTrailing(s: string): string {
  return s.replace(/\.?0+$/, "");
}
