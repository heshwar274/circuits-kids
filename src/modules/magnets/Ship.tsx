// ⛵ the picture of the big question: a ship at sea, and no stars to see
export default function Ship() {
  return (
    <svg viewBox="0 0 400 170" role="img" aria-label="A wooden ship on the sea on a cloudy night" className="w-full rounded-2xl">
      <rect width="400" height="170" fill="#1e3a5f" />
      <g fill="#64748b"><ellipse cx="90" cy="35" rx="75" ry="17" /><ellipse cx="250" cy="24" rx="95" ry="17" /><ellipse cx="360" cy="46" rx="65" ry="15" /></g>
      <path d="M0 125Q25 115 50 125T100 125T150 125T200 125T250 125T300 125T350 125T400 125V170H0Z" fill="#0e7490" />
      <path d="M140 108H265L245 138H162Z" fill="#92400e" stroke="#451a03" strokeWidth="3" />
      <path d="M202 108V42" stroke="#451a03" strokeWidth="5" /><path d="M207 46Q255 74 207 100Z" fill="#fef3c7" /><path d="M197 54Q160 78 197 100Z" fill="#fde68a" />
      <path d="M0 145Q25 135 50 145T100 145T150 145T200 145T250 145T300 145T350 145T400 145V170H0Z" fill="#155e75" />
      <text x="320" y="100" fontSize="34" fontWeight="800" fill="#fde68a">N ?</text>
    </svg>
  )
}
