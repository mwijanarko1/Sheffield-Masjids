import { formatStoreDate, STORE_REVIEWS } from "@/lib/store-data";
import { CarouselItem } from "@/components/ui/carousel";
import ReviewCarousel from "./ReviewCarousel";
import story from "./story.module.css";

/** Written reviews copied from the two stores. */
export default function Reviews() {
  return (
    <section data-sky="maghrib" className={`${story.section} ${story.reviews}`}>
      <h2>What people say</h2>
      <ReviewCarousel count={STORE_REVIEWS.length}>
        {STORE_REVIEWS.map((review) => (
          <CarouselItem key={`${review.platform}-${review.author}-${review.date}`} className={story.reviewSlide}>
            <div className={story.review}>
              <span aria-label={`${review.stars} out of 5 stars`} role="img">
                {"★".repeat(review.stars)}
              </span>
              <blockquote>
                {review.title ? <strong>{review.title}</strong> : null}
                <span lang={review.lang} dir={review.lang === "ar" ? "rtl" : undefined}>
                  {review.text}
                </span>
                {review.translation ? <span className="block">{review.translation}</span> : null}
              </blockquote>
              <footer>
                {review.author}, {review.platform},{" "}
                <time dateTime={review.date}>{formatStoreDate(review.date)}</time>
              </footer>
            </div>
          </CarouselItem>
        ))}
      </ReviewCarousel>
    </section>
  );
}
