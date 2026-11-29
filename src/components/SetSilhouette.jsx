// Siluete simple, desenate de noi, pentru seturile „în curând”.
const SHAPES = {
  castle: (
    <path d="M60 220V110h30V90h20v20h20V90h20v20h20V90h20v20h30v110H190v-50a30 30 0 0 0-60 0v50H60z M110 60h20v30h-20z M230 70h20v40h-20z M60 220h200" />
  ),
  rocket: (
    <path d="M160 30c40 30 55 80 50 140l30 40h-40l-10 20h-60l-10-20H80l30-40c-5-60 10-110 50-140z M145 120a15 15 0 1 0 30 0a15 15 0 1 0-30 0z" />
  ),
  bakery: (
    <path d="M70 220V130l90-60 90 60v90H190v-50h-60v50H70z M50 135l110-75 110 75z M95 160h30v25H95z M195 160h30v25h-30z" />
  ),
}

export default function SetSilhouette({ shape }) {
  return (
    <svg viewBox="0 0 320 240" width="100%" style={{ aspectRatio: '400 / 290' }} aria-hidden="true">
      <g fill="var(--muted)" fillRule="evenodd" opacity="0.45">
        {SHAPES[shape]}
      </g>
    </svg>
  )
}
