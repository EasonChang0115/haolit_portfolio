/** 主要區塊的小標：標題後面接一條短線。 */
export default function SectionLabel({
  children,
  id,
  className = '',
}: {
  children: string
  id?: string
  className?: string
}) {
  return (
    <h2 id={id} className={`section-label ${className}`}>
      {children}
    </h2>
  )
}
