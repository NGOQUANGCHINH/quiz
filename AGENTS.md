# Quy tắc dự án Quiz

- **Luôn cập nhật Mega Nav khi thêm tính năng mới:** Bất kỳ tính năng, chế độ luyện tập hoặc trang mới nào được thêm vào dự án đều phải thêm ngay mục điều hướng tương ứng vào mảng `megaItems` trong `frontend/src/components/TopNav.tsx` (và đồng bộ vào `frontend/src/components/SidebarNav.tsx`).
- **Giữ thanh nav ngang chính gọn nhẹ:** Không thêm các nút tính năng mới lên hàng ngang chính (`primaryLinks`) trong `TopNav.tsx`; giữ ít mục cố định trên hàng ngang và đưa các tính năng mới vào Mega Nav (`megaItems`).
- **Giữ Mega Menu dạng lưới phẳng không tiêu đề cột:** Hiển thị tất cả tính năng trong một lưới phẳng (`top-nav-mega-grid`) không chia tên cột để người dùng lướt mắt tìm nhanh.
- **Luôn build và đẩy lên Git sau khi sửa dự án:** Mỗi khi chỉnh sửa mã nguồn, dữ liệu câu hỏi hoặc hình ảnh trong dự án Quiz, sau khi kiểm tra build thành công phải luôn commit và đẩy thẳng lên Git (`git push`).
