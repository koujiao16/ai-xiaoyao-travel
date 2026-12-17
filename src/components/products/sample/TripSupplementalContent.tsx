/** Render only source-verified content supplied by the user in a future phase. */
export type VerifiedTripReview = { id: string; attribution: string; text: string; sourceLabel: string };
export type VerifiedTripFaq = { question: string; answer: string };
export function TripSupplementalContent({ reviews = [], faq = [], isZh }: { reviews?: VerifiedTripReview[]; faq?: VerifiedTripFaq[]; isZh: boolean }) {
  return <>
    {reviews.length>0 && <section id="reviews" className="scroll-mt-40 border-t py-10"><h2 className="text-2xl font-medium">{isZh ? "真实评价" : "Reviews"}</h2>{reviews.map(review=><blockquote key={review.id} className="mt-4 rounded-2xl bg-white p-5"><p>{review.text}</p><cite className="mt-3 block text-sm not-italic">{review.attribution} · {review.sourceLabel}</cite></blockquote>)}</section>}
    {faq.length>0 && <section id="faq" className="scroll-mt-40 border-t py-10"><h2 className="text-2xl font-medium">FAQ</h2>{faq.map(item=><details key={item.question} className="mt-4 rounded-2xl bg-white p-5"><summary>{item.question}</summary><p className="mt-3">{item.answer}</p></details>)}</section>}
  </>;
}
