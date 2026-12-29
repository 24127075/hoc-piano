// Giáo trình. Mỗi bước là một câu thầy nói và một việc học viên phải đánh:
//   notes: 'C4 D4 E4:2'  dãy nốt phải bấm đúng thứ tự (":2" = ngân 2 phách, dùng cho Nghe mẫu)
//   pc: [0]              bấm một phím bất kỳ thuộc các bậc này (0 = Đô, 1 = Đô thăng, ...), mọi quãng tám
//   hint                 câu nhắc khi bấm sai ở bước dùng pc
//   quiz: true           không tô sáng phím (và không ghi tên nốt trên khuông) cho tới khi sai 2 lần
//   bpm: 66              đánh theo máy gõ nhịp ở tốc độ này; app chấm sớm, trễ và độ ngân
// Cách ghi nốt: 'C3+E3+G3' là các nốt bấm cùng lúc; 'A3/1' ghi rõ số ngón khi tay rời thế tay Đô.
// hand: 'R' | 'L' | 'B' (hai tay) để hiện số ngón theo thế tay Đô. staff: true thì hiện khuông nhạc.
// draft: true là bài chưa thu âm: chỉ hiện khi mở trang với đuôi #nhap. Thu xong thì bỏ dòng này.
// Lời thoại viết theo lối nói miền Nam.
const LESSONS = [
  {
    id: 'ban-phim',
    chapter: 'Làm quen',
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
    chapter: 'Làm quen',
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
    chapter: 'Làm quen',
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
    chapter: 'Làm quen',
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
    chapter: 'Làm quen',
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
    chapter: 'Làm quen',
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
  {
    id: 'phach',
    chapter: 'Giữ nhịp',
    title: 'Phách và nốt đen',
    blurb: 'Đánh theo máy gõ nhịp, mỗi tiếng gõ một nốt.',
    hand: 'R',
    steps: [
      { text: 'Bài này mình tập giữ nhịp nha. Nhạc nào cũng có nhịp đập đều đều, giống tim mình vậy đó. Mỗi nhịp đập kêu là một phách. Bạn đặt ngón 1 tay phải lên Đô giữa, rồi bấm thử một cái coi.', notes: 'C4' },
      { text: 'Giờ mình bật máy gõ nhịp. Bạn nghe 4 tiếng gõ trước, rồi cứ mỗi tiếng gõ bấm Đô một cái, bấm 4 cái. Nốt dài đúng một phách như vầy kêu là nốt đen.', notes: 'C4 C4 C4 C4', bpm: 66 },
      { text: 'Giờ bấm 8 cái liền, ráng cho trúng ngay tiếng gõ nha.', notes: 'C4 C4 C4 C4 C4 C4 C4 C4', bpm: 66 },
      { text: 'Giờ đổi nốt mà vẫn giữ nhịp: Đô, Rê, Mi, Rê, làm hai lần.', notes: 'C4 D4 E4 D4 C4 D4 E4 D4', bpm: 66 },
      { text: 'Máy gõ lẹ hơn xíu nè. Đi lên rồi đi xuống: Đô, Rê, Mi, Fa, Sol, Fa, Mi, Rê.', notes: 'C4 D4 E4 F4 G4 F4 E4 D4', bpm: 76 },
    ],
    end: 'Xong rồi đó! Bạn giữ nhịp được rồi nè. Bài sau mình học nốt ngân dài.',
  },
  {
    id: 'not-dai',
    chapter: 'Giữ nhịp',
    title: 'Nốt trắng và nốt tròn',
    blurb: 'Nốt ngân hai phách, bốn phách, và giữ phím cho đủ.',
    hand: 'R',
    steps: [
      { text: 'Nốt đen dài một phách. Nốt trắng thì dài gấp đôi, hai phách lận: bấm xuống ngay tiếng gõ thứ nhứt, giữ luôn qua tiếng gõ thứ hai rồi mới nhả. Bạn bấm Đô hai nốt trắng coi.', notes: 'C4:2 C4:2', bpm: 66 },
      { text: 'Giờ trộn lại: đen, đen, trắng. Làm hai lần nha.', notes: 'C4 C4 C4:2 C4 C4 C4:2', bpm: 66 },
      { text: 'Nốt tròn là dài nhứt, tới bốn phách lận. Bấm Đô rồi giữ đủ bốn tiếng gõ mới nhả nha. Bạn bấm hai nốt tròn.', notes: 'C4:4 C4:4', bpm: 66 },
      { text: 'Giờ gom hết lại: đen, đen, trắng, rồi một nốt tròn.', notes: 'E4 E4 E4:2 C4:4', bpm: 66 },
      { text: 'Câu chót nè: Mi, Rê, Đô, Rê, rồi Mi, Mi, Mi trắng.', notes: 'E4 D4 C4 D4 E4 E4 E4:2', bpm: 66 },
    ],
    end: 'Ngon lành! Vậy là bạn biết ba loại nốt rồi: đen, trắng với tròn.',
  },
  {
    id: 'buom-vang-nhip',
    chapter: 'Giữ nhịp',
    title: 'Kìa con bướm vàng, đúng nhịp',
    blurb: 'Bài hát đã biết, giờ đánh theo máy gõ nhịp.',
    hand: 'R',
    steps: [
      { text: 'Bài Kìa con bướm vàng bạn đánh được rồi, giờ mình đánh cho đúng nhịp nha. Câu đầu toàn nốt đen: Đô, Rê, Mi, Đô, đánh hai lần.', notes: 'C4 D4 E4 C4 C4 D4 E4 C4', bpm: 72 },
      { text: 'Câu kế: Mi, Fa, Sol, mà nốt Sol là nốt trắng, giữ hai phách. Đánh hai lần.', notes: 'E4 F4 G4:2 E4 F4 G4:2', bpm: 72 },
      { text: 'Giờ ráp nguyên đoạn, giữ nhịp từ đầu tới cuối nha.', notes: 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2', bpm: 72 },
    ],
    end: 'Quá đã! Đánh đúng nhịp là nghe ra bài hát liền, thấy hông?',
  },
  {
    id: 'hoan-ca-nhip',
    chapter: 'Giữ nhịp',
    title: 'Khúc hoan ca, đúng nhịp',
    blurb: 'Thêm nốt chấm dôi: một nốt dài đi với một nốt ngắn.',
    hand: 'R',
    steps: [
      { text: 'Giờ tới Khúc hoan ca. Câu đầu toàn nốt đen: Mi, Mi, Fa, Sol, Sol, Fa, Mi, Rê.', notes: 'E4 E4 F4 G4 G4 F4 E4 D4', bpm: 72 },
      { text: 'Khúc chót có cái mới nè: nốt Mi ngân một phách rưỡi, nốt Rê kế đó ngắn có nửa phách thôi, rồi tới Rê trắng. Bạn bấm Nghe mẫu trước cũng được, rồi đánh: Mi dài, Rê ngắn, Rê.', notes: 'E4:1.5 D4:0.5 D4:2', bpm: 66 },
      { text: 'Ráp nguyên câu hai: Đô, Đô, Rê, Mi, rồi Mi dài, Rê ngắn, Rê.', notes: 'C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2', bpm: 66 },
      { text: 'Giờ đánh nguyên nửa đầu cho đúng nhịp nha.', notes: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2', bpm: 72 },
    ],
    end: 'Ghê chưa! Bạn đánh nhạc Beethoven đúng nhịp luôn rồi đó.',
  },
  {
    id: 'khuong-nhac',
    chapter: 'Đọc khuông nhạc',
    title: 'Khuông nhạc và ba nốt đầu',
    blurb: 'Năm đường kẻ, và chỗ nằm của Đô, Rê, Mi.',
    hand: 'R',
    staff: true,
    steps: [
      { text: 'Bài này mình học đọc nốt nhạc nha. Nhạc được viết trên năm đường kẻ ngang, kêu là khuông nhạc. Nốt nằm càng cao thì tiếng càng cao. Nốt Đô giữa nằm ở dưới khuông, có một cái gạch nhỏ xuyên ngang qua nó. Bạn nhìn nốt trên màn hình rồi bấm Đô giữa coi.', notes: 'C4' },
      { text: 'Nốt Rê thì treo sát ngay dưới đường kẻ dưới cùng. Bạn bấm Đô, rồi Rê.', notes: 'C4 D4' },
      { text: 'Nốt Mi nằm ngay trên đường kẻ thứ nhứt, tính từ dưới đếm lên. Bạn bấm Đô, Rê, Mi.', notes: 'C4 D4 E4' },
      { text: 'Giờ màn hình hổng ghi tên nốt nữa, bạn tự đọc nha. Đánh ba nốt này coi.', notes: 'E4 C4 D4', quiz: true },
      { text: 'Thêm một câu nữa nè.', notes: 'C4 E4 D4 C4', quiz: true },
    ],
    end: 'Xong rồi đó! Bạn đọc được ba nốt đầu tiên trên khuông nhạc rồi nè.',
  },
  {
    id: 'fa-sol',
    chapter: 'Đọc khuông nhạc',
    title: 'Nốt Fa và Sol',
    blurb: 'Khe thứ nhứt, đường kẻ thứ hai, và cái tên khoá Sol.',
    hand: 'R',
    staff: true,
    steps: [
      { text: 'Nốt Fa nằm trong khe thứ nhứt, tức là khoảng trống giữa đường kẻ một với đường kẻ hai. Bạn bấm Mi, rồi Fa.', notes: 'E4 F4' },
      { text: 'Nốt Sol nằm ngay trên đường kẻ thứ hai. Cái hình ở đầu khuông kêu là khoá Sol, vì cái bụng của nó quấn quanh đúng đường kẻ này đó. Bạn bấm Fa, rồi Sol.', notes: 'F4 G4' },
      { text: 'Giờ đi một lèo năm nốt, vừa đánh vừa nhìn nốt leo lên từng bậc nha.', notes: 'C4 D4 E4 F4 G4' },
      { text: 'Tới phần tự đọc nè. Bạn đánh câu này coi.', notes: 'G4 E4 F4 D4 C4', quiz: true },
      { text: 'Câu này nhảy cóc nhiều hơn xíu.', notes: 'C4 E4 G4 F4 D4 C4', quiz: true },
    ],
    end: 'Ngon lành! Năm nốt Đô, Rê, Mi, Fa, Sol bạn đọc được hết rồi.',
  },
  {
    id: 'hinh-not',
    chapter: 'Đọc khuông nhạc',
    title: 'Hình nốt đen, trắng, tròn',
    blurb: 'Nhìn hình nốt là biết ngân bao lâu.',
    hand: 'R',
    staff: true,
    steps: [
      { text: 'Trên khuông nhạc, hình dáng của nốt cho mình biết nó ngân bao lâu. Nốt đen thì đầu tô đen, có cái đuôi thẳng. Bạn đánh bốn nốt đen này theo tiếng gõ nha.', notes: 'C4 D4 E4 D4', bpm: 66 },
      { text: 'Nốt trắng thì đầu rỗng, cũng có đuôi, ngân hai phách. Bạn đánh câu này coi: đen, đen, trắng.', notes: 'E4 E4 E4:2 D4 D4 D4:2', bpm: 66 },
      { text: 'Nốt tròn thì đầu rỗng mà hổng có đuôi, ngân bốn phách. Còn mấy cái vạch đứng là vạch nhịp, chia nhạc ra từng ô, mỗi ô bốn phách. Bạn đánh câu này coi.', notes: 'C4 D4 E4:2 C4:4', bpm: 66 },
      { text: 'Giờ bạn tự đọc luôn cả nốt lẫn nhịp nha.', notes: 'E4 D4 C4:2 D4 E4 C4:2', bpm: 66, quiz: true },
    ],
    end: 'Quá đã! Nhìn hình nốt là bạn biết ngân bao lâu rồi.',
  },
  {
    id: 'doc-bai-moi',
    chapter: 'Đọc khuông nhạc',
    title: 'Đọc một bài mới',
    blurb: 'Một bài dân ca Đức, đọc thẳng từ khuông nhạc.',
    hand: 'R',
    staff: true,
    steps: [
      { text: 'Bài này bạn chưa đánh lần nào hết, mình đọc thẳng từ khuông nhạc luôn nha. Câu một nè, bạn đọc chậm chậm thôi.', notes: 'G4 E4 E4:2 F4 D4 D4:2', quiz: true },
      { text: 'Câu hai leo lên từng bậc.', notes: 'C4 D4 E4 F4 G4 G4 G4:2', quiz: true },
      { text: 'Câu ba mở đầu y chang câu một, mà khúc sau có nhảy cóc.', notes: 'G4 E4 E4:2 F4 D4 D4:2 C4 E4 G4 G4 C4:4', quiz: true },
      { text: 'Giờ đánh nguyên bài theo tiếng gõ nha. Đây là một bài dân ca của nước Đức đó.', notes: 'G4 E4 E4:2 F4 D4 D4:2 C4 D4 E4 F4 G4 G4 G4:2 G4 E4 E4:2 F4 D4 D4:2 C4 E4 G4 G4 C4:4', bpm: 76 },
    ],
    end: 'Ghê chưa! Bạn vừa nhìn nốt mà đánh ra nguyên một bài mới luôn rồi đó.',
  },
  {
    id: 'khoa-fa',
    chapter: 'Đọc khuông nhạc',
    title: 'Khoá Fa cho tay trái',
    blurb: 'Nốt trầm của tay trái viết trên một khuông khác.',
    hand: 'L',
    staff: true,
    steps: [
      { text: 'Tay trái đánh mấy nốt trầm, nên người ta viết bằng một cái khoá khác, kêu là khoá Fa. Trên khuông này, nốt Đô trầm của tay trái nằm ở khe thứ hai, tính từ dưới đếm lên. Bạn đặt ngón út tay trái lên nốt Đô trầm rồi bấm coi.', notes: 'C3' },
      { text: 'Từ đó leo lên từng bậc: Đô, Rê, Mi, Fa, Sol. Cứ khe rồi tới đường kẻ, khe rồi tới đường kẻ.', notes: 'C3 D3 E3 F3 G3' },
      { text: 'Giờ bạn tự đọc nha.', notes: 'C3 E3 G3 E3 C3', quiz: true },
      { text: 'Câu chót nè.', notes: 'G3 F3 E3 D3 C3 E3 C3:2', quiz: true },
    ],
    end: 'Xong hết rồi đó! Khoá Sol cho tay phải, khoá Fa cho tay trái, bạn đọc được cả hai rồi nè.',
  },
  {
    id: 'hai-tay',
    chapter: 'Hai tay và hợp âm',
    title: 'Hai tay cùng lúc',
    blurb: 'Hai bàn tay đánh chung một nốt, cách nhau một quãng tám.',
    hand: 'B',
    steps: [
      { text: 'Giờ mình cho hai tay đánh chung nha. Tay phải đặt ở thế tay Đô, ngón cái trên Đô giữa. Tay trái cũng thế tay Đô, ngón út trên Đô trầm. Bạn bấm hai nốt Đô cùng một lúc coi.', notes: 'C3+C4' },
      { text: 'Giờ hai tay cùng đi lên: Đô, Rê, Mi. Bấm từng cặp một, hai tay xuống cùng lúc nha.', notes: 'C3+C4 D3+D4 E3+E4' },
      { text: 'Đi tiếp lên tới Sol rồi đi xuống.', notes: 'C3+C4 D3+D4 E3+E4 F3+F4 G3+G4 F3+F4 E3+E4 D3+D4 C3+C4' },
      { text: 'Giờ thử câu đầu bài Kìa con bướm vàng bằng cả hai tay coi.', notes: 'C3+C4 D3+D4 E3+E4 C3+C4 C3+C4 D3+D4 E3+E4 C3+C4' },
    ],
    end: 'Ngon lành! Hai tay của bạn đi chung với nhau được rồi đó.',
  },
  {
    id: 'not-tram',
    chapter: 'Hai tay và hợp âm',
    title: 'Tay trái giữ nốt trầm',
    blurb: 'Tay phải đánh giai điệu, tay trái đệm một nốt ở dưới.',
    hand: 'B',
    steps: [
      { text: 'Thường thì tay phải đánh giai điệu, còn tay trái chỉ đệm ở dưới thôi. Mình thử nha: tay trái bấm Đô trầm rồi giữ luôn, tay phải bấm Đô cùng lúc, rồi đánh tiếp Rê, Mi, Rê.', notes: 'C3+C4 D4 E4 D4' },
      { text: 'Giờ đổi nốt trầm. Tay trái bấm Sol bằng ngón cái, tay phải đánh Rê, Mi, Fa, Mi.', notes: 'G3+D4 E4 F4 E4' },
      { text: 'Ráp lại rồi về Đô: nốt trầm Đô, rồi Sol, rồi Đô.', notes: 'C3+C4 D4 E4 D4 G3+D4 E4 F4 E4 C3+C4:4' },
      { text: 'Giờ đệm cho bài Kìa con bướm vàng nha. Tay phải đánh giai điệu như cũ, tay trái bấm Đô trầm ở đầu mỗi ô.', notes: 'C3+C4 D4 E4 C4 C3+C4 D4 E4 C4 C3+E4 F4 G4:2 C3+E4 F4 G4:2' },
    ],
    end: 'Quá đã! Tay trái đệm, tay phải đánh giai điệu, nghe đầy đặn hẳn ra, thấy hông?',
  },
  {
    id: 'hop-am-do',
    chapter: 'Hai tay và hợp âm',
    title: 'Hợp âm Đô',
    blurb: 'Ba nốt Đô, Mi, Sol bấm cùng lúc, mỗi tay một lần.',
    hand: 'B',
    steps: [
      { text: 'Hợp âm là ba nốt bấm cùng một lúc. Hợp âm Đô gồm Đô, Mi, Sol. Bạn dùng tay phải, ngón 1, 3 với 5, bấm ba nốt đó cùng lúc coi.', notes: 'C4+E4+G4' },
      { text: 'Bấm bốn lần liền. Mỗi lần nhấc tay lên rồi bấm xuống, cho ba ngón chạm phím cùng lúc nha.', notes: 'C4+E4+G4 C4+E4+G4 C4+E4+G4 C4+E4+G4' },
      { text: 'Giờ tới tay trái, cũng Đô, Mi, Sol mà ở dưới trầm, ngón 5, 3 với 1.', notes: 'C3+E3+G3' },
      { text: 'Tay trái bấm bốn lần liền.', notes: 'C3+E3+G3 C3+E3+G3 C3+E3+G3 C3+E3+G3' },
      { text: 'Giờ tay trái bấm hợp âm Đô rồi giữ luôn, tay phải đánh Đô, Rê, Mi, Fa, Sol ở trên. Hợp âm bấm chung với nốt Đô đầu tiên nha.', notes: 'C3+E3+G3+C4 D4 E4 F4 G4' },
    ],
    end: 'Ngon lành! Hợp âm Đô là hợp âm quan trọng nhứt đó, bạn bấm được rồi nè.',
  },
  {
    id: 'hop-am-fa-sol',
    chapter: 'Hai tay và hợp âm',
    title: 'Hợp âm Fa và Sol bảy',
    blurb: 'Hai hợp âm nữa cho tay trái, đổi qua lại với hợp âm Đô.',
    hand: 'B',
    steps: [
      { text: 'Giờ học thêm hai hợp âm nữa cho tay trái. Bạn đang ở hợp âm Đô: Đô, Mi, Sol. Giữ yên ngón út ở Đô. Ngón 2 đang nằm sẵn trên Fa, còn ngón cái thì nhích lên một phím, qua nốt La. Bấm ba nốt Đô, Fa, La cùng lúc là ra hợp âm Fa đó. Bấm coi.', notes: 'C3/5+F3/2+A3/1' },
      { text: 'Hợp âm kế là Sol bảy. Lần này ngón cái về lại Sol, ngón 2 vẫn ở Fa, còn ngón út nhích xuống một phím qua bên trái, là nốt Si. Bấm ba nốt Si, Fa, Sol cùng lúc coi.', notes: 'B2/5+F3/2+G3/1' },
      { text: 'Giờ đi một vòng: Đô, Fa, Đô, Sol bảy, rồi về Đô. Đổi chậm chậm thôi nha.', notes: 'C3+E3+G3 C3/5+F3/2+A3/1 C3+E3+G3 B2/5+F3/2+G3/1 C3+E3+G3' },
      { text: 'Thêm một vòng nữa, lần này mỗi hợp âm bấm hai lần.', notes: 'C3+E3+G3 C3+E3+G3 C3/5+F3/2+A3/1 C3/5+F3/2+A3/1 C3+E3+G3 C3+E3+G3 B2/5+F3/2+G3/1 B2/5+F3/2+G3/1 C3+E3+G3' },
    ],
    end: 'Xong rồi đó! Ba hợp âm Đô, Fa, Sol bảy này đệm được cả đống bài hát luôn.',
  },
  {
    id: 'dem-cuu-con',
    chapter: 'Hai tay và hợp âm',
    title: 'Đệm cho Mary có chú cừu con',
    blurb: 'Tay phải đánh giai điệu, tay trái bấm hợp âm Đô và Sol bảy.',
    hand: 'B',
    steps: [
      { text: 'Giờ mình ráp hợp âm vô bài hát nha. Tay phải đánh bài Mary có chú cừu con như cũ, tay trái bấm hợp âm Đô ngay nốt đầu của mỗi ô. Thử hai ô đầu coi.', notes: 'C3+E3+G3+E4 D4 C4 D4 C3+E3+G3+E4 E4 E4:2' },
      { text: 'Hai ô kế: ô đầu đổi qua Sol bảy, ô sau về lại Đô.', notes: 'B2/5+F3/2+G3/1+D4 D4 D4:2 C3+E3+G3+E4 G4 G4:2' },
      { text: 'Ráp bốn ô lại.', notes: 'C3+E3+G3+E4 D4 C4 D4 C3+E3+G3+E4 E4 E4:2 B2/5+F3/2+G3/1+D4 D4 D4:2 C3+E3+G3+E4 G4 G4:2' },
      { text: 'Nửa sau: hai ô hợp âm Đô, một ô Sol bảy, rồi kết bằng Đô.', notes: 'C3+E3+G3+E4 D4 C4 D4 C3+E3+G3+E4 E4 E4 E4 B2/5+F3/2+G3/1+D4 D4 E4 D4 C3+E3+G3+C4:4' },
      { text: 'Giờ đánh nguyên bài bằng hai tay luôn nha.', notes: 'C3+E3+G3+E4 D4 C4 D4 C3+E3+G3+E4 E4 E4:2 B2/5+F3/2+G3/1+D4 D4 D4:2 C3+E3+G3+E4 G4 G4:2 C3+E3+G3+E4 D4 C4 D4 C3+E3+G3+E4 E4 E4 E4 B2/5+F3/2+G3/1+D4 D4 E4 D4 C3+E3+G3+C4:4' },
    ],
    end: 'Ghê chưa! Một mình bạn đánh cả giai điệu lẫn phần đệm luôn rồi đó.',
  },
  {
    id: 'dem-hoan-ca',
    chapter: 'Hai tay và hợp âm',
    title: 'Đệm cho Khúc hoan ca',
    blurb: 'Bài chót của chương: giai điệu Beethoven có hợp âm đệm.',
    hand: 'B',
    steps: [
      { text: 'Bài chót của chương nè: Khúc hoan ca có hợp âm đệm. Ô đầu hợp âm Đô, ô sau Sol bảy. Hợp âm bấm ngay nốt đầu của ô nha.', notes: 'C3+E3+G3+E4 E4 F4 G4 B2/5+F3/2+G3/1+G4 F4 E4 D4' },
      { text: 'Hai ô kế: ô đầu hợp âm Đô. Ô sau thì Đô đi với nốt Mi dài, rồi đổi qua Sol bảy ngay nốt Rê chót.', notes: 'C3+E3+G3+C4 C4 D4 E4 C3+E3+G3+E4:1.5 D4:0.5 B2/5+F3/2+G3/1+D4:2' },
      { text: 'Ráp nửa đầu lại.', notes: 'C3+E3+G3+E4 E4 F4 G4 B2/5+F3/2+G3/1+G4 F4 E4 D4 C3+E3+G3+C4 C4 D4 E4 C3+E3+G3+E4:1.5 D4:0.5 B2/5+F3/2+G3/1+D4:2' },
      { text: 'Nửa sau y chang, chỉ khác ô chót: Sol bảy đi với nốt Rê dài, rồi về Đô ngay nốt Đô chót.', notes: 'C3+E3+G3+C4 C4 D4 E4 B2/5+F3/2+G3/1+D4:1.5 C4:0.5 C3+E3+G3+C4:2' },
      { text: 'Giờ đánh trọn bài bằng hai tay luôn nha.', notes: 'C3+E3+G3+E4 E4 F4 G4 B2/5+F3/2+G3/1+G4 F4 E4 D4 C3+E3+G3+C4 C4 D4 E4 C3+E3+G3+E4:1.5 D4:0.5 B2/5+F3/2+G3/1+D4:2 C3+E3+G3+E4 E4 F4 G4 B2/5+F3/2+G3/1+G4 F4 E4 D4 C3+E3+G3+C4 C4 D4 E4 B2/5+F3/2+G3/1+D4:1.5 C4:0.5 C3+E3+G3+C4:2' },
    ],
    end: 'Quá trời đã! Bạn vừa đánh nhạc Beethoven bằng hai tay, có hợp âm đệm đàng hoàng luôn đó.',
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
  'chord-wrong': 'Trật rồi. Bạn coi mấy phím sáng trên màn hình rồi bấm lại nha.',
  'beat-good-1': 'Trúng nhịp luôn!',
  'beat-good-2': 'Giữ nhịp ngon lành!',
  'beat-early': 'Bạn vô hơi sớm so với tiếng gõ. Ráng chờ ngay tiếng gõ rồi mới bấm, mình làm lại nha.',
  'beat-late': 'Bạn vô hơi trễ so với tiếng gõ. Mình làm lại nha, lần này bấm dứt khoát ngay tiếng gõ.',
  'beat-uneven': 'Nhịp còn chưa đều, lúc sớm lúc trễ. Bạn nghe kỹ tiếng gõ rồi mình làm lại nha.',
  'beat-short': 'Mấy nốt dài bạn nhả tay hơi sớm. Giữ phím cho đủ phách rồi mới nhả, mình làm lại nha.',
  'beat-lost': 'Lạc nhịp rồi. Hổng sao hết, mình đếm lại từ đầu nha.',
  'beat-notes': 'Nhịp thì được mà còn bấm trật nốt. Mình làm lại nha.',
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
