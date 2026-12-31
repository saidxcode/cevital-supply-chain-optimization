export default function Factory() {
  return (
    <svg className="factory" viewBox="0 0 420 160" aria-hidden="true">
      <defs>
        <pattern id="rib" width="5" height="8" patternUnits="userSpaceOnUse">
          <path d="M1 0v8" stroke="#266761" strokeWidth=".65" />
        </pattern>
      </defs>
      <circle cx="266" cy="70" r="58" fill="#e9b74f" />
      <path
        d="M0 140L69 95 91 100 164 56 214 84 241 76 293 112 388 44 420 58V160H0"
        fill="#96c1ad"
      />
      <path
        d="M0 130L63 114 100 120 181 72 257 120 370 81 420 88V160H0"
        fill="#609889"
      />
      <g stroke="#113e39" strokeWidth="1.7" strokeLinejoin="round">
        {[0, 1, 2].map((i) => (
          <g
            key={i}
            transform={
              "translate(" + (118 + i * 40) + "," + (i === 2 ? 14 : 0) + ")"
            }
          >
            <path d="M0 142V58L18 47 36 58V142" fill="#efeee1" />
            <path d="M0 58H36V140H0Z" fill="url(#rib)" />
            <path
              d="M23 58H36V140H23"
              fill="#20665e"
              opacity=".6"
              stroke="none"
            />
            <path d="M0 58h36M0 70h36m-36 17h36m-36 17h36" fill="none" />
          </g>
        ))}
        <path
          d="M110 44H240v6H110zM112 44V36H238V44M128 36v8m17-8v8m17-8v8m17-8v8m17-8v8m17-8v8"
          fill="none"
        />
        <path
          d="M245 143V23h13v120M245 35h13m-13 13h13m-13 13h13"
          fill="#f0cc84"
        />
        <path d="M209 140v-39l42-20v20l42-20v20l42-20v59" fill="#efefe3" />
        <path
          d="M219 107h108v9H219zM227 140v-18h33v18m7 0v-18h33v18"
          fill="#35736a"
        />
        <path d="M295 141v-14h42v-15h45l12 15v14z" fill="#eca941" />
        <path d="M338 111v30h-65v-30z" fill="#fcf4dc" />
        <path d="M357 116h20l8 11h-28z" fill="#236158" />
        {[287, 325, 378].map((x) => (
          <circle
            key={x}
            cx={x}
            cy="141"
            r="7"
            fill="#123d38"
            stroke="#e2eadd"
          />
        ))}
        <path
          d="M39 149H420M58 154h75m170 0h87M74 56q8-2 12 4 4-7 11-6m-8-11q6 0 8 4 3-6 9-5"
          fill="none"
        />
        <path d="M61 145V130L115 102H187V145" fill="#e7b35b" />
        <path
          d="M51 130l62-32h80v6h-78l-54 28zM83 145v-13h22v13m9 0v-19h30v19m9 0v-19h22v19"
          fill="#164a43"
        />
      </g>
    </svg>
  );
}
