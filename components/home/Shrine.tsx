import Image from "next/image";

// The stepped arch follows the torana in the reference photograph. Keep the
// outline and clipping path in the same coordinate system at every size.
const arch = "M12 420V152Q12 94 86 94Q86 54 160 54C215 54 276 44 340 10C404 44 465 54 520 54Q594 54 594 94Q668 94 668 152V420Q668 438 650 438H30Q12 438 12 420Z";

export function Shrine({ label }: { label: string }) {
  return (
    <div className="shrine">
      <svg viewBox="0 0 680 450" aria-hidden="true" className="shrine-trim">
        <defs>
          <clipPath id="shrine-frame" clipPathUnits="objectBoundingBox">
            <path d={arch} transform="scale(.001470588 .002222222)" />
          </clipPath>
          <linearGradient id="brass" x2="0.9" y2="0.4">
            <stop stopColor="#d4750e" />
            <stop offset=".3" stopColor="#ffbd39" />
            <stop offset=".6" stopColor="#ba5606" />
            <stop offset="1" stopColor="#f7ae22" />
          </linearGradient>
        </defs>
        <g fill="none" strokeLinejoin="round">
          <path d={arch} stroke="url(#brass)" strokeWidth="21" />
          <path d={arch} stroke="#fff2c5" strokeWidth="16" />
          <path d={arch} stroke="url(#brass)" strokeWidth="8" />
        </g>
      </svg>
      <Image
        src="/images/utsav-shrine.jpg"
        width={2000}
        height={1182}
        alt={label}
        priority
        sizes="(max-width: 760px) 94vw, 55vw"
        style={{ clipPath: "url(#shrine-frame)" }}
      />
    </div>
  );
}
