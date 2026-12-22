# Nhập đề vào web

Dùng `toan-bo.json` để thay hai bộ đề. Mỗi môn có mảng questions. Không gộp câu theo nội dung hoặc số thứ tự. Giữ nguyên id, kể cả j2-q172a và j2-q172. Hiển thị question, code dưới dạng văn bản thuần rồi images ngay trong cùng câu. Mỗi ảnh là một data URL JPEG hoàn chỉnh, dùng trực tiếp làm src hoặc giải mã ra tệp theo id. Ghép correct với khóa trong options trước khi đảo phương án. Tô đỏ keywords trong câu hỏi và answerKeywords trong đáp án đúng sau khi trả lời.

`cau-co-anh.json` là bản trích riêng của ltm-q118 và ltm-q119. Cập nhật theo id nếu nhập riêng để tránh nhân đôi. Mở on-tap.html để ôn ngoại tuyến.

Word môn mạng bỏ qua số 126. Giữ nguyên các câu lặp và thứ tự trong Word. Câu 131 có dòng đầu sau nhãn Câu 11 và ba dòng tiếp theo, không bổ sung mã nguồn. Giữ đáp án theo ký hiệu và màu tô của Word, kể cả khi có dấu hiệu mâu thuẫn với mã nguồn như câu 45 và 198.
