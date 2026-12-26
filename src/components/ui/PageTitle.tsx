/** 頁面大標。分兩半傳入，換行才不會斷在詞中間。 */
export default function PageTitle({
  thin,
  bold,
  className = '',
}: {
  thin: string
  bold: string
  className?: string
}) {
  return (
    <h1 className={`type-page ${className}`}>
      <span className="inline-block">{thin}</span>
      <span className="inline-block">{bold}</span>
    </h1>
  )
}
