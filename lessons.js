// Giáo trình. Mỗi bước là một câu thầy nói và một việc học viên phải đánh:
//   notes: 'C4 D4 E4:2'  dãy nốt phải bấm đúng thứ tự (":2" = ngân 2 phách, dùng cho Nghe mẫu)
//   pc: [0]              bấm một phím bất kỳ thuộc các bậc này (0 = Đô, 1 = Đô thăng, ...), mọi quãng tám
//   hint                 câu nhắc khi bấm sai ở bước dùng pc
//   quiz: true           không tô sáng phím trên màn hình cho tới khi sai 2 lần
// hand: 'R' | 'L' để hiện số ngón theo thế tay Đô.
const LESSONS = [
  {
    id: 'ban-phim',
    title: 'Làm quen với bàn phím',
    blurb: 'Nhóm phím đen, nốt Đô giữa và năm nốt đầu tiên.',
    steps: [
      {
        text: 'Chào bạn. Hãy nhìn các phím đen trên đàn. Chúng xếp thành từng nhóm hai phím và nhóm ba phím, xen kẽ nhau. Bạn hãy bấm một phím đen bất kỳ trong nhóm hai phím.',
        pc: [1, 3],
        hint: 'Chưa phải. Hãy tìm chỗ chỉ có hai phím đen đứng cạnh nhau, rồi bấm một trong hai phím đó.',
      },
      {
        text: 'Bây giờ bấm một phím đen trong nhóm ba phím.',
        pc: [6, 8, 10],
        hint: 'Chưa phải. Hãy tìm chỗ có ba phím đen đứng cạnh nhau.',
      },
      {
        text: 'Các nhóm phím đen giúp ta tìm nốt. Nốt Đô là phím trắng nằm sát bên trái nhóm hai phím đen. Trên đàn có nhiều nốt Đô. Bạn hãy bấm một nốt Đô bất kỳ.',
        pc: [0],
        hint: 'Chưa phải. Tìm nhóm hai phím đen, rồi bấm phím trắng nằm sát bên trái nhóm đó.',
      },
      { text: 'Nốt Đô nằm gần chính giữa đàn gọi là Đô giữa. Hãy ngồi đối diện với nó, rồi bấm Đô giữa.', notes: 'C4' },
      { text: 'Từ Đô giữa đi sang phải, mỗi phím trắng là một nốt mới: Đô, Rê, Mi. Bạn bấm lần lượt Đô, Rê, Mi.', notes: 'C4 D4 E4' },
      { text: 'Hai nốt tiếp theo là Fa và Sol. Bạn bấm Fa, rồi Sol.', notes: 'F4 G4' },
      { text: 'Giờ đi liền năm nốt: Đô, Rê, Mi, Fa, Sol.', notes: 'C4 D4 E4 F4 G4' },
      { text: 'Kiểm tra một chút nhé. Lần này màn hình không chỉ phím nữa. Bạn bấm nốt Mi.', notes: 'E4', quiz: true },
      { text: 'Bấm nốt Sol.', notes: 'G4', quiz: true },
      { text: 'Cuối cùng, bấm Đô giữa.', notes: 'C4', quiz: true },
    ],
    end: 'Bạn đã tìm được năm nốt đầu tiên: Đô, Rê, Mi, Fa, Sol.',
  },
  {
    id: 'tay-phai',
    title: 'Năm ngón tay phải',
    blurb: 'Số ngón tay và thế tay Đô cho tay phải.',
    hand: 'R',
    steps: [
      { text: 'Các ngón tay được đánh số từ 1 đến 5. Ngón cái là số 1, ngón út là số 5. Đặt ngón cái tay phải lên Đô giữa, bốn ngón còn lại đặt lên bốn phím trắng kế tiếp, mỗi ngón một phím. Giờ bấm Đô bằng ngón 1.', notes: 'C4' },
      { text: 'Giữ nguyên bàn tay ở vị trí đó, cổ tay thả lỏng. Bấm lần lượt năm nốt đi lên, mỗi ngón một nốt. Số trên phím sáng là số ngón.', notes: 'C4 D4 E4 F4 G4' },
      { text: 'Bây giờ đi xuống, từ ngón 5 về ngón 1.', notes: 'G4 F4 E4 D4 C4' },
      { text: 'Đi lên rồi đi xuống liền một mạch. Cố gắng bấm đều tay, không cần nhanh.', notes: 'C4 D4 E4 F4 G4 F4 E4 D4 C4' },
      { text: 'Tập nhảy cách nốt bằng ngón 1, 3 và 5: Đô, Mi, Sol, rồi Sol, Mi, Đô.', notes: 'C4 E4 G4 G4 E4 C4' },
      { text: 'Kiểm tra nhé, màn hình không chỉ phím. Bạn bấm Mi, Rê, Đô.', notes: 'E4 D4 C4', quiz: true },
    ],
    end: 'Tay phải của bạn đã quen với thế tay Đô. Bài sau mình sẽ đánh một bài hát.',
  },
  {
    id: 'buom-vang',
    title: 'Kìa con bướm vàng',
    blurb: 'Bài hát đầu tiên, chỉ dùng năm nốt tay phải.',
    hand: 'R',
    steps: [
      { text: 'Mình sẽ tập bài Kìa con bướm vàng. Đặt tay phải ở thế tay Đô như bài trước. Câu đầu tiên có bốn nốt: Đô, Rê, Mi, Đô. Bạn có thể bấm Nghe mẫu trước khi đánh.', notes: 'C4 D4 E4 C4' },
      { text: 'Câu này được hát hai lần. Bạn đánh liền hai lần.', notes: 'C4 D4 E4 C4 C4 D4 E4 C4' },
      { text: 'Câu tiếp theo: Mi, Fa, Sol. Nốt Sol ngân dài gấp đôi, bạn giữ phím lâu hơn một chút.', notes: 'E4 F4 G4:2' },
      { text: 'Câu này cũng lặp lại hai lần.', notes: 'E4 F4 G4:2 E4 F4 G4:2' },
      { text: 'Giờ ghép cả đoạn từ đầu.', notes: 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2' },
    ],
    end: 'Bạn vừa đánh xong bài hát đầu tiên.',
  },
  {
    id: 'cuu-con',
    title: 'Mary có chú cừu con',
    blurb: 'Bài hát thứ hai, tập các nốt lặp lại và nốt ngân dài.',
    hand: 'R',
    steps: [
      { text: 'Bài này bắt đầu từ nốt Mi, ngón 3. Câu một: Mi, Rê, Đô, Rê, rồi ba nốt Mi, nốt Mi cuối ngân dài.', notes: 'E4 D4 C4 D4 E4 E4 E4:2' },
      { text: 'Câu hai: ba nốt Rê, rồi Mi, Sol, Sol. Nốt thứ ba của mỗi nhóm ngân dài.', notes: 'D4 D4 D4:2 E4 G4 G4:2' },
      { text: 'Câu ba giống câu một, nhưng có bốn nốt Mi liền nhau.', notes: 'E4 D4 C4 D4 E4 E4 E4 E4' },
      { text: 'Câu kết: Rê, Rê, Mi, Rê, rồi về Đô và ngân thật dài.', notes: 'D4 D4 E4 D4 C4:4' },
      { text: 'Giờ ghép cả bài.', notes: 'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:4' },
    ],
    end: 'Bạn đã đánh trọn bài Mary có chú cừu con.',
  },
  {
    id: 'hoan-ca',
    title: 'Khúc hoan ca',
    blurb: 'Giai điệu nổi tiếng của Beethoven, vẫn trong năm nốt.',
    hand: 'R',
    steps: [
      { text: 'Đây là giai điệu Khúc hoan ca của Beethoven. Câu một đi lên rồi đi xuống: Mi, Mi, Fa, Sol, Sol, Fa, Mi, Rê.', notes: 'E4 E4 F4 G4 G4 F4 E4 D4' },
      { text: 'Câu hai: Đô, Đô, Rê, Mi, rồi Mi ngân dài, Rê ngắn, Rê dài.', notes: 'C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2' },
      { text: 'Ghép hai câu lại.', notes: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2' },
      { text: 'Nửa sau mở đầu giống hệt câu một, chỉ khác phần kết: Đô, Đô, Rê, Mi, rồi Rê ngân dài, Đô ngắn, Đô dài.', notes: 'C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2' },
      { text: 'Giờ đánh trọn giai điệu.', notes: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2' },
    ],
    end: 'Bạn vừa đánh một giai điệu của Beethoven.',
  },
  {
    id: 'tay-trai',
    title: 'Tay trái',
    blurb: 'Thế tay Đô cho tay trái, thấp hơn một quãng tám.',
    hand: 'L',
    steps: [
      { text: 'Giờ đến lượt tay trái. Tìm nốt Đô nằm bên trái Đô giữa, thấp hơn một quãng tám. Đặt ngón út tay trái, tức ngón 5, lên nốt Đô đó, bốn ngón còn lại đặt lên bốn phím trắng kế tiếp. Bấm Đô bằng ngón 5.', notes: 'C3' },
      { text: 'Đi lên năm nốt: Đô, Rê, Mi, Fa, Sol. Với tay trái, ngón út bấm trước, ngón cái bấm sau cùng.', notes: 'C3 D3 E3 F3 G3' },
      { text: 'Đi xuống, từ ngón cái về ngón út.', notes: 'G3 F3 E3 D3 C3' },
      { text: 'Đi lên rồi đi xuống liền một mạch.', notes: 'C3 D3 E3 F3 G3 F3 E3 D3 C3' },
      { text: 'Thử đánh câu đầu bài Kìa con bướm vàng bằng tay trái.', notes: 'C3 D3 E3 C3 C3 D3 E3 C3' },
      { text: 'Kiểm tra nhé, màn hình không chỉ phím. Bấm Sol, Mi, Đô bằng tay trái.', notes: 'G3 E3 C3', quiz: true },
    ],
    end: 'Cả hai tay của bạn đã biết thế tay Đô.',
  },
];

// Mọi câu thầy nói, theo mã. Mỗi câu có một tệp thu sẵn audio/<mã>.mp3
// (ElevenLabs, giọng "Trường - Calm and Clear Educator", model eleven_v4).
// Sửa chữ của câu nào thì phải thu lại tệp của câu đó.
const NAMES = ['Đô', 'Đô thăng', 'Rê', 'Rê thăng', 'Mi', 'Fa', 'Fa thăng', 'Sol', 'Sol thăng', 'La', 'La thăng', 'Si'];
const NOTE_SLUG = { 0: 'do', 2: 're', 4: 'mi', 5: 'fa', 7: 'sol' }; // các nốt mà bài học yêu cầu bấm
const LINES = {
  'praise-1': 'Tốt lắm.',
  'praise-2': 'Chuẩn rồi.',
  'praise-3': 'Rất tốt.',
  'praise-4': 'Đúng rồi.',
  'retry-ok': 'Lần này chuẩn rồi.',
  'low': 'Đúng tên nốt rồi, nhưng thấp quá. Hãy sang bên phải.',
  'high': 'Đúng tên nốt rồi, nhưng cao quá. Hãy sang bên trái.',
  'review-some': 'Bạn đánh hết câu rồi, nhưng còn vấp vài chỗ. Mình đánh lại câu này nhé.',
  'review-many': 'Câu này còn vấp nhiều chỗ. Bạn đánh chậm lại rồi thử lại nhé.',
};
for (const [pc, slug] of Object.entries(NOTE_SLUG)) {
  LINES[`wrong-${slug}`] = `Chưa đúng, nốt ${NAMES[pc]}.`;
  LINES[`right-${slug}`] = `Chưa đúng. Nốt ${NAMES[pc]} ở bên phải.`;
  LINES[`left-${slug}`] = `Chưa đúng. Nốt ${NAMES[pc]} ở bên trái.`;
  LINES[`review-${slug}`] = `Bạn đánh hết câu rồi, nhưng còn vấp ở nốt ${NAMES[pc]}. Mình đánh lại câu này nhé.`;
}
for (const lesson of LESSONS) {
  lesson.steps.forEach((step, i) => {
    LINES[`${lesson.id}-${i + 1}`] = step.text;
    if (step.hint) LINES[`${lesson.id}-${i + 1}-hint`] = step.hint;
  });
  LINES[`${lesson.id}-end`] = `Hoàn thành bài học. ${lesson.end}`;
}
