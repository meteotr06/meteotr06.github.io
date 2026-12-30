

export const dkYazi = ({ yari, sn }) => { const d = Math.floor(sn / 60) + 1; return d > 45 ? `${yari * 45}+${d - 45}` : String((yari - 1) * 45 + d); };
