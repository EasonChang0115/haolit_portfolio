/** 互動旁的一句說明。沒有 JavaScript 時多一句為什麼按了沒反應。 */
export default function DemoNote({ children }: { children?: string }) {
  return (
    <p className="text-soft text-[14px]">
      {`${children ?? ''}這是網站上的示範，不是原產品的程式。`}
      <noscript>（互動需要 JavaScript。）</noscript>
    </p>
  )
}
