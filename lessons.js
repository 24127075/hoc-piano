// Giáo trình. Mỗi bước là một câu thầy nói và một việc học viên phải đánh:
//   notes: 'C4 D4 E4:2'  dãy nốt phải bấm đúng thứ tự (":2" = ngân 2 phách, dùng cho Nghe mẫu)
//   pc: [0]              bấm một phím bất kỳ thuộc các bậc này (0 = Đô, 1 = Đô thăng, ...), mọi quãng tám
//   hint                 câu nhắc khi bấm sai ở bước dùng pc
//   quiz: true           không tô sáng phím trên màn hình cho tới khi sai 2 lần
// hand: 'R' | 'L' để hiện số ngón theo thế tay Đô.
// Lời thoại viết theo lối nói miền Nam.
const LESSONS = [
  {
    id: 'ban-phim',
    title: 'Làm quen với bàn phím',
    blurb: 'Nhóm phím đen, nốt Đô giữa và năm nốt đầu tiên.',
    steps: [
      {
        text: 'Chào bạn nha! Giờ bạn ngó mấy phím đen trên đàn coi. Thấy hông? Tụi nó đứng thành từng nhóm: nhóm hai phím, rồi tới nhóm ba phím, cứ xen kẽ nhau vậy đó! Bạn bấm thử một phím đen trong nhóm hai phím coi, phím nào cũng được.',
        pc: [1, 3],
        hint: 'Trật rồi nha. Bạn kiếm chỗ nào chỉ có hai phím đen đứng kế nhau, rồi bấm đại một trong hai phím đó.',
      },
      {
        text: 'Giờ tới nhóm ba phím nha. Bạn bấm một phím đen trong nhóm ba phím coi.',
        pc: [6, 8, 10],
        hint: 'Trật rồi. Bạn kiếm chỗ có ba phím đen đứng kế nhau á.',
      },
      {
        text: 'Mấy nhóm phím đen này là để mình dò nốt đó. Nốt Đô là phím trắng nằm sát bên trái nhóm hai phím đen. Trên đàn có cả đống nốt Đô luôn! Bạn bấm thử một nốt Đô coi, nốt nào cũng được.',
        pc: [0],
        hint: 'Chưa trúng. Bạn kiếm nhóm hai phím đen, rồi bấm phím trắng nằm sát bên trái nhóm đó nha.',
      },
      { text: 'Nốt Đô nằm gần ngay chính giữa cây đàn, người ta kêu là Đô giữa. Bạn ngồi ngay trước mặt nó, rồi bấm Đô giữa coi.', notes: 'C4' },
      { text: 'Từ Đô giữa đi qua bên phải, mỗi phím trắng là một nốt mới: Đô, Rê, Mi. Bạn bấm lần lượt Đô, Rê, Mi nha.', notes: 'C4 D4 E4' },
      { text: 'Hai nốt kế tiếp là Fa với Sol. Bạn bấm Fa, rồi Sol.', notes: 'F4 G4' },
      { text: 'Giờ mình đi một lèo năm nốt luôn: Đô, Rê, Mi, Fa, Sol.', notes: 'C4 D4 E4 F4 G4' },
      { text: 'Giờ kiểm tra xíu nha. Lần này màn hình hổng chỉ phím nữa đâu. Bạn bấm nốt Mi coi.', notes: 'E4', quiz: true },
      { text: 'Tới nốt Sol nè.', notes: 'G4', quiz: true },
      { text: 'Cuối cùng, bạn bấm Đô giữa nha.', notes: 'C4', quiz: true },
    ],
    end: 'Xong bài rồi đó! Vui hông? Vậy là bạn kiếm được năm nốt đầu tiên rồi nè: Đô, Rê, Mi, Fa, Sol. Mấy bài sau cũng dễ giống vậy thôi, giỏi quá trời luôn nghen!',
  },
  {
    id: 'tay-phai',
    title: 'Năm ngón tay phải',
    blurb: 'Số ngón tay và thế tay Đô cho tay phải.',
    hand: 'R',
    steps: [
      { text: 'Mấy ngón tay mình có đánh số hết đó, từ 1 tới 5. Ngón cái là số 1, ngón út là số 5. Bạn đặt ngón cái tay phải lên Đô giữa, bốn ngón còn lại đặt lên bốn phím trắng kế bên, mỗi ngón một phím. Rồi, giờ bấm Đô bằng ngón 1 coi.', notes: 'C4' },
      { text: 'Bạn để yên bàn tay ở đó nha, cổ tay thả lỏng thôi. Bấm lần lượt năm nốt đi lên, mỗi ngón một nốt. Con số trên phím sáng là số ngón đó.', notes: 'C4 D4 E4 F4 G4' },
      { text: 'Giờ đi xuống, từ ngón 5 về ngón 1.', notes: 'G4 F4 E4 D4 C4' },
      { text: 'Đi lên rồi đi xuống một lèo luôn. Ráng bấm cho đều tay, hổng cần lẹ đâu.', notes: 'C4 D4 E4 F4 G4 F4 E4 D4 C4' },
      { text: 'Giờ tập nhảy cóc nha, dùng ngón 1, 3 với 5: Đô, Mi, Sol, rồi Sol, Mi, Đô.', notes: 'C4 E4 G4 G4 E4 C4' },
      { text: 'Kiểm tra xíu nha, màn hình hổng chỉ phím đâu. Bạn bấm Mi, Rê, Đô coi.', notes: 'E4 D4 C4', quiz: true },
    ],
    end: 'Xong rồi đó! Tay phải của bạn quen với thế tay Đô rồi nè. Bài sau mình đánh nguyên một bài hát luôn nha.',
  },
  {
    id: 'buom-vang',
    title: 'Kìa con bướm vàng',
    blurb: 'Bài hát đầu tiên, chỉ dùng năm nốt tay phải.',
    hand: 'R',
    steps: [
      { text: 'Bữa nay mình tập bài Kìa con bướm vàng nha. Bạn đặt tay phải ở thế tay Đô y như bài trước. Câu đầu có bốn nốt: Đô, Rê, Mi, Đô. Bạn bấm Nghe mẫu trước cũng được, rồi đánh theo.', notes: 'C4 D4 E4 C4' },
      { text: 'Câu này người ta hát hai lần lận. Bạn đánh liền hai lần luôn nha.', notes: 'C4 D4 E4 C4 C4 D4 E4 C4' },
      { text: 'Câu kế tiếp: Mi, Fa, Sol. Nốt Sol ngân dài gấp đôi, bạn giữ phím lâu hơn xíu nha.', notes: 'E4 F4 G4:2' },
      { text: 'Câu này cũng lặp lại hai lần nè.', notes: 'E4 F4 G4:2 E4 F4 G4:2' },
      { text: 'Giờ mình ráp nguyên đoạn lại, đánh từ đầu nha.', notes: 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2' },
    ],
    end: 'Quá đã! Bạn vừa đánh xong bài hát đầu tiên rồi đó.',
  },
  {
    id: 'cuu-con',
    title: 'Mary có chú cừu con',
    blurb: 'Bài hát thứ hai, tập các nốt lặp lại và nốt ngân dài.',
    hand: 'R',
    steps: [
      { text: 'Bài này bắt đầu từ nốt Mi, ngón 3 nha. Câu một: Mi, Rê, Đô, Rê, rồi ba nốt Mi liền, nốt Mi chót ngân dài ra.', notes: 'E4 D4 C4 D4 E4 E4 E4:2' },
      { text: 'Câu hai: ba nốt Rê, rồi Mi, Sol, Sol. Nốt thứ ba của mỗi nhóm thì ngân dài.', notes: 'D4 D4 D4:2 E4 G4 G4:2' },
      { text: 'Câu ba giống y chang câu một vậy đó, mà có tới bốn nốt Mi liền nhau lận!', notes: 'E4 D4 C4 D4 E4 E4 E4 E4' },
      { text: 'Câu chót: Rê, Rê, Mi, Rê, rồi về Đô, ngân thiệt dài nha.', notes: 'D4 D4 E4 D4 C4:4' },
      { text: 'Giờ ráp nguyên bài luôn nè.', notes: 'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:4' },
    ],
    end: 'Ngon lành! Bạn đánh trọn bài Mary có chú cừu con rồi đó.',
  },
  {
    id: 'hoan-ca',
    title: 'Khúc hoan ca',
    blurb: 'Giai điệu nổi tiếng của Beethoven, vẫn trong năm nốt.',
    hand: 'R',
    steps: [
      { text: 'Đây là giai điệu Khúc hoan ca của ông Beethoven đó nha. Câu một đi lên rồi đi xuống: Mi, Mi, Fa, Sol, Sol, Fa, Mi, Rê.', notes: 'E4 E4 F4 G4 G4 F4 E4 D4' },
      { text: 'Câu hai: Đô, Đô, Rê, Mi, rồi Mi ngân dài, Rê ngắn, Rê dài.', notes: 'C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2' },
      { text: 'Giờ ráp hai câu lại nha.', notes: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2' },
      { text: 'Nửa sau mở đầu y chang câu một, chỉ khác khúc chót: Đô, Đô, Rê, Mi, rồi Rê ngân dài, Đô ngắn, Đô dài.', notes: 'C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2' },
      { text: 'Giờ đánh trọn giai điệu luôn nè.', notes: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2' },
    ],
    end: 'Ghê chưa! Bạn vừa đánh nhạc của Beethoven rồi đó.',
  },
  {
    id: 'tay-trai',
    title: 'Tay trái',
    blurb: 'Thế tay Đô cho tay trái, thấp hơn một quãng tám.',
    hand: 'L',
    steps: [
      { text: 'Giờ tới lượt tay trái nha. Bạn kiếm nốt Đô nằm bên trái Đô giữa, thấp hơn một quãng tám. Đặt ngón út tay trái, tức là ngón 5 đó, lên nốt Đô này, bốn ngón còn lại đặt lên bốn phím trắng kế bên. Rồi bấm Đô bằng ngón 5 coi.', notes: 'C3' },
      { text: 'Đi lên năm nốt: Đô, Rê, Mi, Fa, Sol. Tay trái thì ngón út bấm trước, ngón cái bấm chót nha.', notes: 'C3 D3 E3 F3 G3' },
      { text: 'Giờ đi xuống, từ ngón cái về ngón út.', notes: 'G3 F3 E3 D3 C3' },
      { text: 'Đi lên rồi đi xuống một lèo luôn.', notes: 'C3 D3 E3 F3 G3 F3 E3 D3 C3' },
      { text: 'Giờ thử đánh câu đầu bài Kìa con bướm vàng bằng tay trái coi.', notes: 'C3 D3 E3 C3 C3 D3 E3 C3' },
      { text: 'Kiểm tra xíu nha, màn hình hổng chỉ phím đâu. Bạn bấm Sol, Mi, Đô bằng tay trái coi.', notes: 'G3 E3 C3', quiz: true },
    ],
    end: 'Xong hết rồi đó! Vậy là hai tay của bạn đều biết thế tay Đô rồi nè.',
  },
];

// Mọi câu thầy nói, theo mã. Mỗi câu có một tệp thu sẵn audio/<mã>.mp3.
// Kịch bản đã gửi đi thu (có thẻ cảm xúc và cách viết theo phát âm miền Nam) nằm trong audio/loi-thoai.json.
// Sửa chữ của câu nào thì phải thu lại tệp của câu đó.
const NAMES = ['Đô', 'Đô thăng', 'Rê', 'Rê thăng', 'Mi', 'Fa', 'Fa thăng', 'Sol', 'Sol thăng', 'La', 'La thăng', 'Si'];
const NOTE_SLUG = { 0: 'do', 2: 're', 4: 'mi', 5: 'fa', 7: 'sol' }; // các nốt mà bài học yêu cầu bấm
const LINES = {
  'praise-1': 'Ngon lành!',
  'praise-2': 'Trúng phóc!',
  'praise-3': 'Quá đã!',
  'praise-4': 'Chuẩn luôn!',
  'retry-ok': 'Đó, lần này ngon rồi!',
  'low': 'Trúng tên nốt rồi đó, mà thấp quá. Bạn đi qua bên tay phải nữa nha.',
  'high': 'Trúng tên nốt rồi đó, mà cao quá. Bạn đi qua bên tay trái nữa nha.',
  'review-some': 'Hết câu rồi đó, mà còn vấp vài chỗ à nha. Mình đánh lại câu này thêm lần nữa hen.',
  'review-many': 'Câu này còn vấp hơi nhiều nha. Bạn đánh chậm lại thôi, rồi thử lại coi.',
};
for (const [pc, slug] of Object.entries(NOTE_SLUG)) {
  LINES[`wrong-${slug}`] = `Trật rồi, nốt ${NAMES[pc]} kìa.`;
  LINES[`right-${slug}`] = `Trật rồi nha. Nốt ${NAMES[pc]} nằm bên tay phải kìa.`;
  LINES[`left-${slug}`] = `Trật rồi nha. Nốt ${NAMES[pc]} nằm bên tay trái kìa.`;
  LINES[`review-${slug}`] = `Hết câu rồi đó, mà còn vấp ngay nốt ${NAMES[pc]} à nha. Mình đánh lại câu này thêm lần nữa hen.`;
}
for (const lesson of LESSONS) {
  lesson.steps.forEach((step, i) => {
    LINES[`${lesson.id}-${i + 1}`] = step.text;
    if (step.hint) LINES[`${lesson.id}-${i + 1}-hint`] = step.hint;
  });
  LINES[`${lesson.id}-end`] = lesson.end;
}
