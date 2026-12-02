export interface PrepExample { en: string; vi: string; }
export interface PrepUsage { rule: string; examples: PrepExample[]; }
export interface PrepWord { word: string; meaning: string; }
export interface PrepRow { word: string; meaning: string; example: string; exampleVi: string; }

export interface PrepItem {
  id: string;
  nameVi: string;
  nameEn: string;
  group: 'basic' | 'phrase';
  tag: string;
  color: string;
  shortFormula: string;
  formulas: { label: string; text: string }[];
  words: PrepWord[];
  table?: PrepRow[];
  usages: PrepUsage[];
  signals: string[];
  examples: PrepExample[];
  note?: string;
}

export const PREP_GROUPS = [
  { id: 'basic', title: 'Giới từ cơ bản theo nhóm', subtitle: '6 nhóm giới từ thường gặp', color: '#3b82f6', badge: '6 nhóm' },
  { id: 'phrase', title: 'Mở rộng: giới từ đi kèm & cụm cố định', subtitle: 'Dependent Prepositions & Fixed Phrases', color: '#a855f7', badge: '4 chủ đề' },
] as const;

export const PREPOSITIONS: PrepItem[] = [
  {
    id: 'p-place',
    nameVi: '1. Giới từ chỉ vị trí (nơi chốn)',
    nameEn: 'Prepositions of Place',
    group: 'basic',
    tag: 'Nơi chốn',
    color: '#10b981',
    shortFormula: 'AT = điểm | ON = bề mặt | IN = bên trong',
    formulas: [
      { label: 'AT', text: 'at + địa điểm cụ thể / một điểm (at home, at school, at the door)' },
      { label: 'ON', text: 'on + bề mặt có tiếp xúc / tên đường / tầng (on the table, on Le Loi Street, on the 3rd floor)' },
      { label: 'IN', text: 'in + không gian bao quanh / thành phố / quốc gia (in a room, in Hanoi, in Vietnam)' },
    ],
    words: [],
    table: [
      { word: 'in', meaning: 'Trong', example: 'in the room', exampleVi: 'trong phòng' },
      { word: 'on', meaning: 'Trên, có tiếp xúc', example: 'on the table', exampleVi: 'trên bàn' },
      { word: 'at', meaning: 'Tại, ở', example: 'at school', exampleVi: 'ở trường' },
      { word: 'under', meaning: 'Bên dưới', example: 'under the bed', exampleVi: 'dưới giường' },
      { word: 'above', meaning: 'Phía trên', example: 'above the clouds', exampleVi: 'phía trên những đám mây' },
      { word: 'below', meaning: 'Phía dưới', example: 'below the picture', exampleVi: 'phía dưới bức tranh' },
      { word: 'over', meaning: 'Phía trên, bao phủ', example: 'over the bridge', exampleVi: 'phía trên cây cầu' },
      { word: 'behind', meaning: 'Phía sau', example: 'behind the house', exampleVi: 'phía sau ngôi nhà' },
      { word: 'in front of', meaning: 'Phía trước', example: 'in front of the school', exampleVi: 'phía trước trường' },
      { word: 'next to', meaning: 'Bên cạnh', example: 'next to me', exampleVi: 'bên cạnh tôi' },
      { word: 'beside', meaning: 'Bên cạnh', example: 'beside the door', exampleVi: 'bên cạnh cửa' },
      { word: 'between', meaning: 'Ở giữa hai người/vật', example: 'between two houses', exampleVi: 'giữa hai ngôi nhà' },
      { word: 'among', meaning: 'Ở giữa nhiều người/vật', example: 'among friends', exampleVi: 'giữa những người bạn' },
      { word: 'near', meaning: 'Gần', example: 'near my house', exampleVi: 'gần nhà tôi' },
      { word: 'far from', meaning: 'Xa', example: 'far from school', exampleVi: 'xa trường' },
      { word: 'opposite', meaning: 'Đối diện', example: 'opposite the bank', exampleVi: 'đối diện ngân hàng' },
      { word: 'inside', meaning: 'Bên trong', example: 'inside the box', exampleVi: 'bên trong cái hộp' },
      { word: 'outside', meaning: 'Bên ngoài', example: 'outside the house', exampleVi: 'bên ngoài ngôi nhà' },
      { word: 'around', meaning: 'Xung quanh', example: 'around the table', exampleVi: 'xung quanh cái bàn' },
      { word: 'against', meaning: 'Dựa vào, áp vào', example: 'against the wall', exampleVi: 'dựa vào tường' },
    ],
    usages: [
      { rule: 'AT / ON / IN: chọn theo kiểu không gian — điểm, bề mặt hay bên trong', examples: [
        { en: 'She is at home.', vi: 'Cô ấy đang ở nhà.' },
        { en: 'The book is on the table.', vi: 'Quyển sách ở trên bàn.' },
        { en: 'They live in Ho Chi Minh City.', vi: 'Họ sống ở TP. Hồ Chí Minh.' },
      ] },
      { rule: 'above / over (phía trên) và below / under (phía dưới)', examples: [
        { en: 'There is a lamp above the table.', vi: 'Có một chiếc đèn phía trên bàn.' },
        { en: 'The cat is under the chair.', vi: 'Con mèo ở dưới cái ghế.' },
      ] },
      { rule: 'between (hai đối tượng) và among (từ ba đối tượng trở lên)', examples: [
        { en: 'The bank is between the school and the park.', vi: 'Ngân hàng nằm giữa trường học và công viên.' },
        { en: 'She was sitting among the children.', vi: 'Cô ấy ngồi giữa đám trẻ.' },
      ] },
      { rule: 'inside / outside / around / against', examples: [
        { en: 'The keys are inside the box.', vi: 'Chìa khóa ở trong hộp.' },
        { en: 'He leaned against the wall.', vi: 'Anh ấy dựa vào tường.' },
      ] },
    ],
    signals: [
      'in a car / taxi nhưng on a bus / train / plane (xem thêm phần 5).',
      'at the corner (góc đường) ≠ in the corner (góc trong phòng).',
      'above / below: không nhất thiết chạm nhau; over / under: thường ngay trên / dưới, có thể bao phủ.',
    ],
    examples: [
      { en: "I'll meet you at the cinema.", vi: 'Tôi sẽ gặp bạn ở rạp phim.' },
      { en: 'There is a picture on the wall.', vi: 'Có một bức tranh trên tường.' },
      { en: 'My seat is next to the window.', vi: 'Chỗ ngồi của tôi cạnh cửa sổ.' },
    ],
    note: 'Mẹo nhớ: AT = điểm nhỏ → ON = bề mặt → IN = không gian bao quanh.',
  },
  {
    id: 'p-time',
    nameVi: '2. Giới từ chỉ thời gian',
    nameEn: 'Prepositions of Time',
    group: 'basic',
    tag: 'Thời gian',
    color: '#3b82f6',
    shortFormula: 'AT + giờ | ON + ngày | IN + tháng/năm',
    formulas: [
      { label: 'AT', text: "at + giờ / thời điểm cụ thể (at 7 o'clock, at noon, at night)" },
      { label: 'ON', text: 'on + thứ / ngày / ngày tháng (on Monday, on June 5th)' },
      { label: 'IN', text: 'in + tháng / năm / mùa / thế kỷ / buổi (in June, in 2026, in summer, in the morning)' },
      { label: 'FOR / SINCE', text: 'for + khoảng thời gian | since + mốc thời gian' },
      { label: 'BY / UNTIL', text: 'by + mốc = muộn nhất là | until + mốc = cho đến khi' },
      { label: 'FROM...TO', text: 'from + mốc + to + mốc = từ ... đến ...' },
    ],
    words: [],
    table: [
      { word: 'in', meaning: 'Tháng, năm, mùa, buổi', example: 'in 2026, in the morning', exampleVi: 'vào năm 2026, vào buổi sáng' },
      { word: 'on', meaning: 'Thứ, ngày, ngày cụ thể', example: 'on Monday, on June 5th', exampleVi: 'vào thứ Hai, vào ngày 5/6' },
      { word: 'at', meaning: 'Giờ cụ thể', example: "at 7 o'clock", exampleVi: 'lúc 7 giờ' },
      { word: 'before', meaning: 'Trước', example: 'before dinner', exampleVi: 'trước bữa tối' },
      { word: 'after', meaning: 'Sau', example: 'after school', exampleVi: 'sau giờ học' },
      { word: 'during', meaning: 'Trong suốt một khoảng thời gian', example: 'during the lesson', exampleVi: 'trong suốt buổi học' },
      { word: 'since', meaning: 'Từ một mốc thời gian', example: 'since 2020', exampleVi: 'từ năm 2020' },
      { word: 'for', meaning: 'Trong bao lâu', example: 'for two years', exampleVi: 'trong hai năm' },
      { word: 'until / till', meaning: 'Cho đến khi', example: 'until 5 PM', exampleVi: 'cho đến 5 giờ chiều' },
      { word: 'by', meaning: 'Trước hoặc không muộn hơn', example: 'by Monday', exampleVi: 'muộn nhất là thứ Hai' },
      { word: 'from', meaning: 'Từ', example: 'from Monday', exampleVi: 'từ thứ Hai' },
      { word: 'to', meaning: 'Đến', example: 'from 8 to 10', exampleVi: 'từ 8 đến 10 giờ' },
      { word: 'within', meaning: 'Trong vòng', example: 'within two days', exampleVi: 'trong vòng hai ngày' },
    ],
    usages: [
      { rule: "AT: giờ & thời điểm — at 6 o'clock, at noon, at midnight, at night", examples: [
        { en: "I get up at 6 o'clock.", vi: 'Tôi thức dậy lúc 6 giờ.' },
      ] },
      { rule: 'ON: thứ, ngày, ngày lễ — on Monday, on my birthday, on Christmas Day', examples: [
        { en: 'We have a meeting on Monday.', vi: 'Chúng tôi họp vào thứ Hai.' },
      ] },
      { rule: 'IN: tháng, năm, mùa, buổi — in May, in 2005, in summer, in the evening; in + khoảng thời gian = sau bao lâu', examples: [
        { en: 'I was born in 2005.', vi: 'Tôi sinh năm 2005.' },
        { en: 'The bus will come in 10 minutes.', vi: 'Xe buýt sẽ đến sau 10 phút.' },
      ] },
      { rule: 'FOR: bao lâu | SINCE: từ khi nào (dùng với thì hoàn thành) | DURING: + danh từ chỉ giai đoạn', examples: [
        { en: 'I have lived here for 5 years.', vi: 'Tôi sống ở đây được 5 năm.' },
        { en: 'She has worked here since 2020.', vi: 'Cô ấy làm ở đây từ năm 2020.' },
        { en: 'He slept during the film.', vi: 'Anh ấy ngủ trong lúc xem phim.' },
      ] },
      { rule: 'BY: hạn chót (trước hoặc không muộn hơn) | UNTIL: kéo dài liên tục đến mốc đó', examples: [
        { en: 'Finish the report by Friday.', vi: 'Hoàn thành báo cáo muộn nhất là thứ Sáu.' },
        { en: 'I will wait here until 6 pm.', vi: 'Tôi sẽ đợi ở đây đến 6 giờ chiều.' },
      ] },
      { rule: 'FROM ... TO: từ ... đến | WITHIN: trong vòng', examples: [
        { en: 'The shop is open from 8 am to 9 pm.', vi: 'Cửa hàng mở từ 8 giờ sáng đến 9 giờ tối.' },
        { en: 'Please reply within 24 hours.', vi: 'Vui lòng trả lời trong vòng 24 giờ.' },
      ] },
    ],
    signals: [
      'Không dùng giới từ trước: today, tomorrow, yesterday, tonight, next week, last year, every day, this morning.',
      'in the morning / afternoon / evening nhưng at night; on Monday morning.',
      'for + số đo (3 days) ≠ during + danh từ (the war); while + mệnh đề (S + V).',
      'BY = deadline (xong trước đó) ≠ UNTIL = tiếp tục đến đó rồi dừng.',
    ],
    examples: [
      { en: 'The class starts at 8 am on Monday.', vi: 'Lớp học bắt đầu lúc 8 giờ sáng thứ Hai.' },
      { en: 'We often travel in July.', vi: 'Chúng tôi thường đi du lịch vào tháng 7.' },
      { en: 'I stayed at the office until 10 pm.', vi: 'Tôi ở lại văn phòng đến 10 giờ tối.' },
    ],
    note: 'Mẹo nhớ IN – ON – AT: IN = khoảng thời gian lớn (in 2026, in June) · ON = ngày cụ thể (on Monday, on June 5th) · AT = thời điểm cụ thể (at 7 AM, at noon).',
  },
  {
    id: 'p-move',
    nameVi: '3. Giới từ chỉ hướng và sự di chuyển',
    nameEn: 'Prepositions of Direction & Movement',
    group: 'basic',
    tag: 'Chuyển động',
    color: '#f97316',
    shortFormula: 'V chuyển động + giới từ + nơi đến / đi',
    formulas: [
      { label: 'Cấu trúc', text: 'S + V (go, walk, run, come...) + giới từ + nơi chốn' },
      { label: 'Cặp đối lập', text: 'into ↔ out of · onto ↔ off · up ↔ down · to ↔ from · towards ↔ away from' },
    ],
    words: [],
    table: [
      { word: 'to', meaning: 'Đến', example: 'go to school', exampleVi: 'đi đến trường' },
      { word: 'from', meaning: 'Từ', example: 'come from Vietnam', exampleVi: 'đến từ Việt Nam' },
      { word: 'into', meaning: 'Đi vào bên trong', example: 'go into the room', exampleVi: 'đi vào phòng' },
      { word: 'out of', meaning: 'Ra khỏi', example: 'get out of the car', exampleVi: 'bước ra khỏi xe' },
      { word: 'onto', meaning: 'Lên trên', example: 'jump onto the bed', exampleVi: 'nhảy lên giường' },
      { word: 'off', meaning: 'Rời khỏi bề mặt', example: 'get off the bus', exampleVi: 'xuống xe buýt' },
      { word: 'through', meaning: 'Xuyên qua', example: 'walk through the forest', exampleVi: 'đi xuyên qua khu rừng' },
      { word: 'across', meaning: 'Băng qua', example: 'walk across the street', exampleVi: 'băng qua đường' },
      { word: 'along', meaning: 'Dọc theo', example: 'walk along the river', exampleVi: 'đi dọc bờ sông' },
      { word: 'past', meaning: 'Đi qua', example: 'walk past the bank', exampleVi: 'đi ngang qua ngân hàng' },
      { word: 'toward(s)', meaning: 'Hướng về phía', example: 'walk towards me', exampleVi: 'đi về phía tôi' },
      { word: 'up', meaning: 'Lên', example: 'go up the stairs', exampleVi: 'đi lên cầu thang' },
      { word: 'down', meaning: 'Xuống', example: 'go down the stairs', exampleVi: 'đi xuống cầu thang' },
      { word: 'away from', meaning: 'Ra xa khỏi', example: 'move away from me', exampleVi: 'tránh xa tôi ra' },
      { word: 'around', meaning: 'Đi vòng quanh', example: 'walk around the park', exampleVi: 'đi vòng quanh công viên' },
    ],
    usages: [
      { rule: 'TO / FROM: đích đến và điểm xuất phát', examples: [
        { en: 'I go to school by bike.', vi: 'Tôi đi học bằng xe đạp.' },
        { en: 'She comes from Japan.', vi: 'Cô ấy đến từ Nhật Bản.' },
      ] },
      { rule: 'INTO / OUT OF (vào – ra khỏi không gian) và ONTO / OFF (lên – xuống khỏi bề mặt)', examples: [
        { en: 'He walked into the room.', vi: 'Anh ấy bước vào phòng.' },
        { en: 'The cat jumped off the sofa.', vi: 'Con mèo nhảy xuống khỏi ghế sofa.' },
      ] },
      { rule: 'THROUGH (xuyên qua) – ACROSS (băng qua bề mặt) – ALONG (dọc theo) – AROUND (vòng quanh) – PAST (đi ngang qua)', examples: [
        { en: 'The train goes through a tunnel.', vi: 'Tàu chạy xuyên qua đường hầm.' },
        { en: 'We walked across the bridge.', vi: 'Chúng tôi đi bộ qua cầu.' },
        { en: 'She walked past the bank.', vi: 'Cô ấy đi ngang qua ngân hàng.' },
      ] },
      { rule: 'UP / DOWN / TOWARD(S) / AWAY FROM', examples: [
        { en: 'He ran up the stairs.', vi: 'Anh ấy chạy lên cầu thang.' },
        { en: 'Move away from the fire!', vi: 'Tránh xa đám lửa ra!' },
      ] },
    ],
    signals: [
      'Động từ chuyển động: go, come, walk, run, drive, fly, jump, climb → thường kèm giới từ chuyển động.',
      'arrive in + thành phố / nước; arrive at + địa điểm nhỏ (không dùng "to").',
      'get on / off bus, train, plane; get in / out of car, taxi.',
    ],
    examples: [
      { en: 'She took the book out of her bag.', vi: 'Cô ấy lấy quyển sách ra khỏi cặp.' },
      { en: 'The boy climbed over the wall.', vi: 'Cậu bé trèo qua bức tường.' },
      { en: 'We arrived at the airport at 5 am.', vi: 'Chúng tôi đến sân bay lúc 5 giờ sáng.' },
    ],
  },
  {
    id: 'p-dist',
    nameVi: '4. Giới từ chỉ khoảng cách và vị trí tương đối',
    nameEn: 'Distance & Relative Position',
    group: 'basic',
    tag: 'Khoảng cách',
    color: '#14b8a6',
    shortFormula: 'near / far from / close to / next to ...',
    formulas: [
      { label: 'Khoảng cách', text: 'near, close to (gần) ↔ far from (xa)' },
      { label: 'Vị trí tương đối', text: 'next to (cạnh) · in front of (trước) · behind (sau) · between (giữa) · opposite (đối diện)' },
      { label: 'Cấu trúc', text: 'S + be + giới từ + danh từ / đại từ' },
    ],
    words: [],
    table: [
      { word: 'near', meaning: 'Gần', example: 'near my house', exampleVi: 'gần nhà tôi' },
      { word: 'far from', meaning: 'Xa', example: 'far from here', exampleVi: 'xa nơi này' },
      { word: 'close to', meaning: 'Gần', example: 'close to the station', exampleVi: 'gần nhà ga' },
      { word: 'next to', meaning: 'Ngay bên cạnh', example: 'next to the door', exampleVi: 'ngay cạnh cửa' },
      { word: 'in front of', meaning: 'Phía trước', example: 'in front of me', exampleVi: 'phía trước tôi' },
      { word: 'behind', meaning: 'Phía sau', example: 'behind the car', exampleVi: 'phía sau chiếc xe' },
      { word: 'between', meaning: 'Giữa hai vật', example: 'between the chairs', exampleVi: 'giữa hai cái ghế' },
      { word: 'opposite', meaning: 'Đối diện', example: 'opposite my house', exampleVi: 'đối diện nhà tôi' },
    ],
    usages: [
      { rule: 'near / close to (gần) – far from (xa)', examples: [
        { en: 'My house is near the park.', vi: 'Nhà tôi gần công viên.' },
        { en: 'Is the hotel far from here?', vi: 'Khách sạn có xa đây không?' },
        { en: 'The hotel is close to the station.', vi: 'Khách sạn gần nhà ga.' },
      ] },
      { rule: 'next to (ngay cạnh) – in front of (phía trước) – behind (phía sau)', examples: [
        { en: 'She sat next to the door.', vi: 'Cô ấy ngồi cạnh cửa.' },
        { en: 'The car is in front of the house.', vi: 'Xe hơi ở phía trước ngôi nhà.' },
        { en: 'The bookstore is behind the post office.', vi: 'Hiệu sách ở sau bưu điện.' },
      ] },
      { rule: 'between (giữa hai vật) – opposite (đối diện)', examples: [
        { en: 'He stood between his two brothers.', vi: 'Anh ấy đứng giữa hai người anh.' },
        { en: 'The supermarket is opposite the bank.', vi: 'Siêu thị đối diện ngân hàng.' },
      ] },
    ],
    signals: [
      'far from luôn đi với "from"; close to luôn đi với "to".',
      'near + N (không có to): near my house.',
      'Hỏi đường / vị trí: Where is ...? → trả lời bằng các giới từ này.',
    ],
    examples: [
      { en: 'The school is far from my house.', vi: 'Trường học xa nhà tôi.' },
      { en: "Let's meet in front of the cinema.", vi: 'Gặp nhau trước rạp phim nhé.' },
      { en: 'She lives opposite my house.', vi: 'Cô ấy sống đối diện nhà tôi.' },
    ],
  },
  {
    id: 'p-means',
    nameVi: '5. Giới từ chỉ phương tiện và cách thức',
    nameEn: 'Means & Manner',
    group: 'basic',
    tag: 'Phương tiện',
    color: '#6366f1',
    shortFormula: 'BY + phương tiện | ON/IN + xe | WITH + công cụ',
    formulas: [
      { label: 'BY', text: 'by + phương tiện (không có mạo từ): by bus, by car, by train' },
      { label: 'ON / IN', text: 'on + xe lớn (bus, train, plane) | in + xe nhỏ (car, taxi)' },
      { label: 'WITH / WITHOUT', text: 'with + công cụ / có | without + không có' },
      { label: 'LIKE / AS', text: 'like = giống như | as = với tư cách là' },
    ],
    words: [],
    table: [
      { word: 'by', meaning: 'Bằng phương tiện', example: 'by bus, by car', exampleVi: 'bằng xe buýt, bằng ô tô' },
      { word: 'on', meaning: 'Trên phương tiện lớn', example: 'on a bus, on a train', exampleVi: 'trên xe buýt, trên tàu' },
      { word: 'in', meaning: 'Trong phương tiện nhỏ', example: 'in a car, in a taxi', exampleVi: 'trong ô tô, trong taxi' },
      { word: 'with', meaning: 'Với, bằng công cụ', example: 'with a pen', exampleVi: 'bằng bút' },
      { word: 'without', meaning: 'Không có', example: 'without money', exampleVi: 'không có tiền' },
      { word: 'like', meaning: 'Giống như', example: 'like my father', exampleVi: 'giống bố tôi' },
      { word: 'as', meaning: 'Với tư cách là', example: 'as a teacher', exampleVi: 'với tư cách là giáo viên' },
    ],
    usages: [
      { rule: 'BY + phương tiện: đi bằng gì (không dùng a / the)', examples: [
        { en: 'I go to work by bus.', vi: 'Tôi đi làm bằng xe buýt.' },
        { en: 'They travel by train.', vi: 'Họ đi du lịch bằng tàu.' },
      ] },
      { rule: 'ON (xe lớn, có thể đi lại bên trong) – IN (xe nhỏ)', examples: [
        { en: 'She is on the bus.', vi: 'Cô ấy đang ở trên xe buýt.' },
        { en: 'He is in a taxi.', vi: 'Anh ấy đang ở trong taxi.' },
      ] },
      { rule: 'WITH (dùng công cụ) – WITHOUT (không có)', examples: [
        { en: 'He writes with a pen.', vi: 'Anh ấy viết bằng bút.' },
        { en: "You can't live without water.", vi: 'Bạn không thể sống thiếu nước.' },
      ] },
      { rule: 'LIKE (giống như) – AS (với tư cách là / chức năng)', examples: [
        { en: 'She looks like her mother.', vi: 'Cô ấy trông giống mẹ.' },
        { en: 'He works as a teacher.', vi: 'Anh ấy làm giáo viên.' },
      ] },
    ],
    signals: [
      'Đi bộ dùng on foot, không dùng by foot.',
      'by + phương tiện nhưng on the bus (chỉ rõ chiếc xe cụ thể).',
      'like + danh từ (so sánh) ≠ as + nghề nghiệp / vai trò.',
    ],
    examples: [
      { en: 'We went to Da Nang by plane.', vi: 'Chúng tôi đi Đà Nẵng bằng máy bay.' },
      { en: 'She cut the paper with scissors.', vi: 'Cô ấy cắt giấy bằng kéo.' },
      { en: 'He speaks like a native speaker.', vi: 'Anh ấy nói như người bản xứ.' },
    ],
    note: 'Mẹo: phương tiện lớn đứng/đi lại được → ON; phương tiện nhỏ ngồi gọn → IN; nói chung chung → BY.',
  },
  {
    id: 'p-other',
    nameVi: '6. Các giới từ thường gặp khác',
    nameEn: 'Other Common Prepositions',
    group: 'basic',
    tag: 'Thường gặp',
    color: '#ec4899',
    shortFormula: 'about, of, for, because of, due to, instead of ...',
    formulas: [
      { label: 'Lý do', text: 'because of / due to + danh từ (do, bởi vì)' },
      { label: 'Thay thế', text: 'instead of + danh từ / V-ing (thay vì)' },
      { label: 'Nguồn', text: 'according to + người / nguồn tin (theo)' },
      { label: 'Chủ đề', text: 'about + chủ đề (về) | about + số lượng (khoảng)' },
    ],
    words: [],
    table: [
      { word: 'about', meaning: 'Về', example: 'talk about English', exampleVi: 'nói về tiếng Anh' },
      { word: 'of', meaning: 'Của', example: 'a cup of tea', exampleVi: 'một tách trà' },
      { word: 'for', meaning: 'Cho, dành cho', example: 'a gift for you', exampleVi: 'món quà dành cho bạn' },
      { word: 'with', meaning: 'Với', example: 'with my friends', exampleVi: 'với bạn bè tôi' },
      { word: 'without', meaning: 'Không có', example: 'without you', exampleVi: 'không có bạn' },
      { word: 'by', meaning: 'Bởi, bằng', example: 'written by him', exampleVi: 'được viết bởi anh ấy' },
      { word: 'of', meaning: 'Của', example: 'the color of the car', exampleVi: 'màu của chiếc xe' },
      { word: 'like', meaning: 'Giống', example: 'look like me', exampleVi: 'trông giống tôi' },
      { word: 'as', meaning: 'Như, với tư cách', example: 'work as a doctor', exampleVi: 'làm bác sĩ' },
      { word: 'because of', meaning: 'Bởi vì', example: 'because of the rain', exampleVi: 'bởi vì cơn mưa' },
      { word: 'due to', meaning: 'Do, bởi vì', example: 'due to the weather', exampleVi: 'do thời tiết' },
      { word: 'instead of', meaning: 'Thay vì', example: 'instead of sleeping', exampleVi: 'thay vì ngủ' },
      { word: 'according to', meaning: 'Theo', example: 'according to the teacher', exampleVi: 'theo giáo viên' },
      { word: 'about', meaning: 'Khoảng', example: 'about 10 people', exampleVi: 'khoảng 10 người' },
    ],
    usages: [
      { rule: 'ABOUT: về (chủ đề) hoặc khoảng (số lượng)', examples: [
        { en: 'We talked about English.', vi: 'Chúng tôi nói về tiếng Anh.' },
        { en: 'About 10 people came.', vi: 'Khoảng 10 người đã đến.' },
      ] },
      { rule: 'OF: của, thuộc về / chỉ lượng — FOR: cho, dành cho', examples: [
        { en: 'I want a cup of tea.', vi: 'Tôi muốn một tách trà.' },
        { en: 'This gift is for you.', vi: 'Món quà này dành cho bạn.' },
      ] },
      { rule: 'BECAUSE OF / DUE TO + danh từ (khác với because + mệnh đề)', examples: [
        { en: 'We stayed home because of the rain.', vi: 'Chúng tôi ở nhà vì mưa.' },
        { en: 'The flight was delayed due to the weather.', vi: 'Chuyến bay bị hoãn do thời tiết.' },
      ] },
      { rule: 'INSTEAD OF + N / V-ing — ACCORDING TO + người / nguồn', examples: [
        { en: 'He played games instead of studying.', vi: 'Anh ấy chơi game thay vì học.' },
        { en: 'According to the teacher, the test is easy.', vi: 'Theo giáo viên, bài kiểm tra dễ.' },
      ] },
      { rule: 'BY: bởi (bị động) / bằng — WITH: cùng với — WITHOUT: không có', examples: [
        { en: 'The book was written by him.', vi: 'Cuốn sách do anh ấy viết.' },
        { en: 'I went there with my friends.', vi: 'Tôi đến đó cùng bạn bè.' },
      ] },
    ],
    signals: [
      'because + S + V ≠ because of + N: because it rained / because of the rain.',
      'instead of + V-ing (không dùng to V).',
      'about đứng trước số = khoảng (approximately).',
    ],
    examples: [
      { en: 'I am talking about my plan.', vi: 'Tôi đang nói về kế hoạch của mình.' },
      { en: 'She was late because of the traffic.', vi: 'Cô ấy đến muộn vì kẹt xe.' },
      { en: 'Instead of coffee, I drink tea.', vi: 'Thay vì cà phê, tôi uống trà.' },
    ],
  },

  // ================= ĐI KÈM & CỤM CỐ ĐỊNH =================
  {
    id: 'phrase-adj',
    nameVi: 'Tính từ + giới từ',
    nameEn: 'Adjective + Preposition',
    group: 'phrase',
    tag: 'Đi kèm',
    color: '#a855f7',
    shortFormula: 'be + Adj + giới từ + N / V-ing',
    formulas: [
      { label: 'Cấu trúc', text: 'S + be + tính từ + giới từ + danh từ / V-ing' },
      { label: 'Lưu ý', text: 'Sau giới từ luôn là danh từ, đại từ hoặc V-ing (không dùng to V)' },
    ],
    words: [
      { word: 'good / bad / excellent at', meaning: 'giỏi / dở về' },
      { word: 'interested in', meaning: 'quan tâm đến' },
      { word: 'afraid / scared of', meaning: 'sợ' },
      { word: 'proud of', meaning: 'tự hào về' },
      { word: 'tired of', meaning: 'chán ngán' },
      { word: 'worried about', meaning: 'lo lắng về' },
      { word: 'angry / annoyed with (người)', meaning: 'giận ai' },
      { word: 'angry / upset about (việc)', meaning: 'giận / buồn về việc' },
      { word: 'famous for', meaning: 'nổi tiếng vì' },
      { word: 'different from', meaning: 'khác với' },
      { word: 'similar to', meaning: 'giống với' },
      { word: 'married to', meaning: 'kết hôn với' },
      { word: 'responsible for', meaning: 'chịu trách nhiệm về' },
      { word: 'kind / nice to', meaning: 'tốt với' },
      { word: 'ready for', meaning: 'sẵn sàng cho' },
      { word: 'full of', meaning: 'đầy' },
      { word: 'keen on', meaning: 'say mê' },
      { word: 'sorry for / about', meaning: 'xin lỗi / tiếc về' },
    ],
    usages: [
      { rule: 'good / bad at + N / V-ing: giỏi / dở về việc gì', examples: [
        { en: 'She is good at singing.', vi: 'Cô ấy hát giỏi.' },
        { en: 'I am bad at math.', vi: 'Tôi học toán dở.' } ] },
      { rule: 'interested in / afraid of / proud of / tired of + N / V-ing', examples: [
        { en: 'He is interested in music.', vi: 'Anh ấy quan tâm đến âm nhạc.' },
        { en: 'I am afraid of spiders.', vi: 'Tôi sợ nhện.' },
        { en: 'We are proud of you.', vi: 'Chúng tôi tự hào về bạn.' } ] },
      { rule: 'different from / similar to / famous for / responsible for', examples: [
        { en: 'Da Lat is famous for its flowers.', vi: 'Đà Lạt nổi tiếng với hoa.' },
        { en: 'Your idea is similar to mine.', vi: 'Ý tưởng của bạn giống ý tưởng của tôi.' } ] },
    ],
    signals: [
      'Tính từ chỉ cảm xúc / năng lực thường đi với giới từ cố định → học thuộc theo cụm.',
      'different from (Anh & Mỹ), different than (Mỹ, ít dùng), different to (Anh, thân mật).',
    ],
    examples: [
      { en: 'She is worried about her exam.', vi: 'Cô ấy lo lắng về kỳ thi.' },
      { en: 'He is married to a doctor.', vi: 'Anh ấy kết hôn với một bác sĩ.' },
      { en: 'The box is full of toys.', vi: 'Cái hộp đầy đồ chơi.' },
    ],
  },
  {
    id: 'phrase-verb',
    nameVi: 'Động từ + giới từ',
    nameEn: 'Verb + Preposition',
    group: 'phrase',
    tag: 'Đi kèm',
    color: '#8b5cf6',
    shortFormula: 'V + giới từ + N / V-ing',
    formulas: [
      { label: 'Cấu trúc', text: 'S + động từ + giới từ + tân ngữ (danh từ / đại từ / V-ing)' },
      { label: 'Lưu ý', text: 'Một số động từ đổi nghĩa khi đổi giới từ (look at / look for / look after)' },
    ],
    words: [
      { word: 'listen to', meaning: 'nghe' },
      { word: 'look at', meaning: 'nhìn vào' },
      { word: 'look for', meaning: 'tìm kiếm' },
      { word: 'look after', meaning: 'chăm sóc' },
      { word: 'wait for', meaning: 'chờ đợi' },
      { word: 'depend on', meaning: 'phụ thuộc vào' },
      { word: 'belong to', meaning: 'thuộc về' },
      { word: 'believe in', meaning: 'tin vào' },
      { word: 'agree with (người) / agree on (vấn đề)', meaning: 'đồng ý' },
      { word: 'laugh at', meaning: 'cười nhạo' },
      { word: 'think about / of', meaning: 'nghĩ về' },
      { word: 'talk / speak to (sb) about (sth)', meaning: 'nói chuyện với ai về' },
      { word: 'pay for', meaning: 'trả tiền cho' },
      { word: 'ask for', meaning: 'yêu cầu, xin' },
      { word: 'apply for', meaning: 'nộp đơn xin' },
      { word: 'arrive at / in', meaning: 'đến' },
      { word: 'suffer from', meaning: 'chịu đựng' },
      { word: 'worry about', meaning: 'lo lắng về' },
      { word: 'succeed in', meaning: 'thành công trong' },
      { word: 'complain about', meaning: 'phàn nàn về' },
    ],
    usages: [
      { rule: 'listen to / look at / wait for / belong to / depend on', examples: [
        { en: 'Please listen to me.', vi: 'Làm ơn nghe tôi nói.' },
        { en: 'This book belongs to Nam.', vi: 'Quyển sách này là của Nam.' },
        { en: 'It depends on the weather.', vi: 'Còn tùy thời tiết.' } ] },
      { rule: 'Cùng động từ khác giới từ → khác nghĩa: look at / look for / look after', examples: [
        { en: 'I am looking for my keys.', vi: 'Tôi đang tìm chìa khóa.' },
        { en: 'She looks after her grandmother.', vi: 'Cô ấy chăm sóc bà.' } ] },
      { rule: 'pay for / ask for / apply for / suffer from / succeed in', examples: [
        { en: 'He paid for the meal.', vi: 'Anh ấy trả tiền bữa ăn.' },
        { en: 'She applied for a job at a bank.', vi: 'Cô ấy nộp đơn xin việc ở ngân hàng.' } ] },
    ],
    signals: [
      'wait for, listen to, look at: sau giới từ thêm tân ngữ; không bỏ giới từ.',
      'Sau giới từ dùng V-ing: succeed in passing, think about going.',
    ],
    examples: [
      { en: 'We are waiting for the bus.', vi: 'Chúng tôi đang chờ xe buýt.' },
      { en: 'Do you believe in ghosts?', vi: 'Bạn có tin vào ma không?' },
      { en: 'Don\'t laugh at him.', vi: 'Đừng cười nhạo cậu ấy.' },
    ],
  },
  {
    id: 'phrase-noun',
    nameVi: 'Danh từ + giới từ',
    nameEn: 'Noun + Preposition',
    group: 'phrase',
    tag: 'Đi kèm',
    color: '#d946ef',
    shortFormula: 'N + giới từ + N / V-ing',
    formulas: [
      { label: 'Cấu trúc', text: 'danh từ + giới từ cố định + danh từ / V-ing' },
      { label: 'Ví dụ', text: 'a reason for / a solution to / an increase in' },
    ],
    words: [
      { word: 'reason for', meaning: 'lý do cho' },
      { word: 'solution to', meaning: 'giải pháp cho' },
      { word: 'answer to', meaning: 'câu trả lời cho' },
      { word: 'key to', meaning: 'chìa khóa của' },
      { word: 'problem with', meaning: 'vấn đề với' },
      { word: 'increase / decrease in', meaning: 'sự tăng / giảm về' },
      { word: 'cause of', meaning: 'nguyên nhân của' },
      { word: 'effect / impact on', meaning: 'ảnh hưởng đến' },
      { word: 'difference between', meaning: 'sự khác biệt giữa' },
      { word: 'relationship with / between', meaning: 'mối quan hệ với' },
      { word: 'demand for', meaning: 'nhu cầu về' },
      { word: 'invitation to', meaning: 'lời mời đến' },
      { word: 'photo / picture of', meaning: 'ảnh của' },
      { word: 'interest in', meaning: 'sự quan tâm đến' },
      { word: 'experience in / of', meaning: 'kinh nghiệm về' },
    ],
    usages: [
      { rule: 'reason for / solution to / answer to / key to', examples: [
        { en: 'What is the reason for your delay?', vi: 'Lý do bạn đến trễ là gì?' },
        { en: 'We need a solution to this problem.', vi: 'Chúng ta cần giải pháp cho vấn đề này.' } ] },
      { rule: 'increase in / decrease in / effect on / demand for', examples: [
        { en: 'There was an increase in prices.', vi: 'Giá cả đã tăng.' },
        { en: 'Smoking has a bad effect on health.', vi: 'Hút thuốc ảnh hưởng xấu đến sức khỏe.' } ] },
      { rule: 'difference between ... and ... / relationship with', examples: [
        { en: 'What is the difference between these two words?', vi: 'Hai từ này khác nhau chỗ nào?' } ] },
    ],
    signals: [
      'Cụm danh từ + giới từ cần học theo cụm — khó đoán theo nghĩa tiếng Việt.',
      'problem with / trouble with (vấn đề với) nhưng solution to (giải pháp cho).',
    ],
    examples: [
      { en: 'She has a good relationship with her parents.', vi: 'Cô ấy có mối quan hệ tốt với bố mẹ.' },
      { en: 'There is no key to success.', vi: 'Không có chìa khóa nào cho thành công.' },
      { en: 'I got an invitation to the party.', vi: 'Tôi nhận được lời mời đến bữa tiệc.' },
    ],
  },
  {
    id: 'phrase-fixed',
    nameVi: 'Cụm giới từ cố định',
    nameEn: 'Fixed Prepositional Phrases',
    group: 'phrase',
    tag: 'Đi kèm',
    color: '#ec4899',
    shortFormula: 'in / on / at / by / for + N (cụm cố định)',
    formulas: [
      { label: 'IN', text: 'in time, in the end, in fact, in general, in love, in trouble, in a hurry' },
      { label: 'ON', text: 'on time, on purpose, on holiday, on foot, on the phone, on TV, on fire' },
      { label: 'AT', text: 'at the end of, at first, at last, at least, at once, at present, at risk' },
      { label: 'BY / FOR', text: 'by car / bus / bike, by mistake, by chance; for example, for sale, for free' },
    ],
    words: [
      { word: 'on time', meaning: 'đúng giờ' },
      { word: 'in time', meaning: 'kịp lúc (không muộn)' },
      { word: 'at the end of', meaning: 'ở cuối (cái gì)' },
      { word: 'in the end', meaning: 'cuối cùng (rốt cuộc)' },
      { word: 'at first', meaning: 'lúc đầu' },
      { word: 'at last', meaning: 'cuối cùng (sau thời gian dài chờ)' },
      { word: 'at least', meaning: 'ít nhất' },
      { word: 'in fact', meaning: 'thực tế là' },
      { word: 'by mistake', meaning: 'nhầm lẫn' },
      { word: 'by chance', meaning: 'tình cờ' },
      { word: 'by car / bus / bike', meaning: 'bằng xe hơi / xe buýt / xe đạp' },
      { word: 'on foot', meaning: 'đi bộ' },
      { word: 'on holiday / on vacation', meaning: 'đang đi nghỉ' },
      { word: 'for example', meaning: 'ví dụ' },
      { word: 'for sale', meaning: 'để bán' },
      { word: 'out of order', meaning: 'bị hỏng' },
      { word: 'in a hurry', meaning: 'vội vàng' },
      { word: 'in charge of', meaning: 'phụ trách' },
    ],
    usages: [
      { rule: 'on time (đúng giờ) ≠ in time (kịp lúc)', examples: [
        { en: 'The train arrived on time.', vi: 'Tàu đến đúng giờ.' },
        { en: 'We got there in time to see the start.', vi: 'Chúng tôi đến kịp để xem phần mở đầu.' } ] },
      { rule: 'at the end of (cuối của một thứ cụ thể) ≠ in the end (cuối cùng, kết quả)', examples: [
        { en: 'We have an exam at the end of the term.', vi: 'Có bài thi vào cuối học kỳ.' },
        { en: 'In the end, she passed the exam.', vi: 'Cuối cùng cô ấy đã đậu kỳ thi.' } ] },
      { rule: 'by + phương tiện (không có mạo từ) / on foot', examples: [
        { en: 'I go to work by bus.', vi: 'Tôi đi làm bằng xe buýt.' },
        { en: 'He goes to school on foot.', vi: 'Cậu ấy đi bộ đến trường.' } ] },
      { rule: 'at first (lúc đầu) – at last (cuối cùng cũng) – at least (ít nhất)', examples: [
        { en: 'At first I didn\'t like him, but now we are friends.', vi: 'Lúc đầu tôi không thích anh ấy nhưng giờ chúng tôi là bạn.' },
        { en: 'You should drink at least two liters of water a day.', vi: 'Bạn nên uống ít nhất hai lít nước mỗi ngày.' } ] },
    ],
    signals: [
      'Phương tiện: by + phương tiện (không có a / the) — nhưng in / on a specific car / bus: on the bus.',
      'Các cụm này không thể thay giới từ khác: học thuộc cả cụm.',
    ],
    examples: [
      { en: 'Sorry, I took your bag by mistake.', vi: 'Xin lỗi, tôi lấy nhầm túi của bạn.' },
      { en: 'My parents are on holiday in Da Nang.', vi: 'Bố mẹ tôi đang đi nghỉ ở Đà Nẵng.' },
      { en: 'This house is for sale.', vi: 'Ngôi nhà này đang được rao bán.' },
    ],
  },
];
