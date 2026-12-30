export class PicturePuzzle {
  readonly pieces = Math.random() < 0.5 ? [1, 2, 0] : [2, 0, 1];
  selected: number | undefined;

  get solved() {
    return this.pieces.every((piece, i) => piece === i);
  }

  choose(index: number) {
    if (this.pieces[index] === index) return;
    if (this.selected === undefined) {
      this.selected = index;
      return;
    }
    const first = this.selected;
    this.selected = undefined;
    [this.pieces[first], this.pieces[index]] = [this.pieces[index]!, this.pieces[first]!];
  }
}
