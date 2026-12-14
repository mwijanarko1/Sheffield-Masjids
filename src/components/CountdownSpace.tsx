/** Takes the height of the countdown's digits, so a card does not grow when the live countdown appears. */
export default function CountdownSpace() {
  return (
    <div aria-hidden className="invisible @container">
      <div className="text-[length:clamp(1.75rem,12cqi,4.5rem)]">
        <div className="font-bold leading-[1.1]">00</div>
        <div className="text-[9px] uppercase sm:text-[10px]">min</div>
      </div>
    </div>
  );
}
