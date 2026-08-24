# Echoes of Bloom - Pixel Asset Guide

Thư mục này chứa toàn bộ tài nguyên hình ảnh (Pixel Art Sprites) cho game **Echoes of Bloom**.

## 📁 Cấu trúc thư mục & Tên file chuẩn

### 1. `characters/` (Nhân vật công chúa)
- `princess_idle.png`: Tư thế đứng yên (32x32 px hoặc spritesheet 4 frames 128x32 px).
- `princess_walk.png`: Hoạt ảnh bước đi (32x32 px hoặc spritesheet 6 frames 192x32 px).
- `princess_plant.png`: Động tác gieo hạt giống (32x32 px hoặc spritesheet 3 frames 96x32 px).
- `princess_pray.png`: Động tác cầu nguyện / suy nghĩ tích cực (32x32 px hoặc 4 frames 128x32 px).
- `princess_hurt.png`: Biểu cảm / nhấp nháy khi ở trên vùng đất độc (32x32 px hoặc 2 frames 64x32 px).
- `princess_faint.png`: Ngã gục khi hết máu (32x32 px hoặc 4 frames 128x32 px).
- `princess_win.png`: Ăn mừng khi thoát khỏi rừng (32x32 px hoặc 4 frames 128x32 px).

### 2. `environment/` (Địa hình & Môi trường)
- `tile_safe_grass.png`: Ô cỏ xanh an toàn, nắng vàng ấm áp (32x32 px).
- `tile_corrupt_forest.png`: Ô đất rừng tím đen độc hại (32x32 px).
- `tile_purifying.png`: Hiệu ứng ô đất chuyển từ tím sang xanh (32x32 px hoặc 5 frames 160x32 px).
- `bg_layer_sky.png`: Background bầu trời xa (640x360 px hoặc lặp ngang).
- `bg_layer_trees.png`: Background hàng cây rừng sương tím (640x180 px).
- `exit_portal.png`: Cây cổ thụ cổng thời không cổ kính (4 frames 256x80 px).
- `tree_willow.png`: Cây liễu rủ huyền ảo đung đưa (2 frames 128x80 px).
- `tree_pine_large.png`: Cây thông đại thụ đung đưa (2 frames 128x80 px).
- `tree_pine_small.png`: Cây thông con / thông thon đung đưa (2 frames 96x64 px).

### 3. `plants/` (Quá trình sinh trưởng của cây)
- `plant_stage_0_seed.png`: Hạt giống vừa vùi xuống đất (32x32 px).
- `plant_stage_1_sprout.png`: Cây mầm nhú 2 lá (32x32 px).
- `plant_stage_2_growing.png`: Cây vươn cành lá xanh tươi (32x32 px).
- `plant_stage_3_bud.png`: Cây bắt đầu kết nụ phát sáng (32x32 px).
- `plant_stage_4_bloom.png`: Cây đại thụ nở hoa rực rỡ (32x32 px hoặc 32x48 px).
- `ancient_oak_stages.png`: 5 giai đoạn sinh trưởng của Cây Bồ Đề Cổ Thụ (5 frames 240x48 px).
- `bodhi_tree_bloomed.png`: Cây Bồ Đề Cổ Thụ ngàn năm đại thụ đung đưa (2 frames 256x128 px).
- `plant_withered.png`: Cây khô héo khi gặp câu tiêu cực (32x32 px).

### 4. `items/` (Vật phẩm)
- `seed_item.png`: Hạt giống vàng lấp lánh (16x16 px).

### 5. `fx/` (Hiệu ứng)
- `fx_sparkle.png`: Hạt bụi sáng khi nhập câu tích cực (16x16 px hoặc 4 frames 64x16 px).
- `fx_poison_smoke.png`: Khói độc tím bốc lên ở chân (16x16 px hoặc 4 frames 64x16 px).
- `fx_seed_burst.png`: Hiệu ứng nổ hạt giống khi cây mãn hạn tuổi đời (32x32 px hoặc 4 frames 128x32 px).

### 6. `ui/` (Giao diện)
- `heart_full.png`: Trái tim đầy máu (16x16 px).
- `heart_empty.png`: Trái tim mất máu (16x16 px).
- `seed_counter_icon.png`: Icon hạt giống trên thanh UI (16x16 px).
- `input_box_frame.png`: (Tùy chọn) Khung viền hộp thoại gõ chữ.

---
> 💡 **Lưu ý:** Tất cả các ảnh nên có nền trong suốt (transparent `.png`). Nếu chưa làm kịp animations dạng strip/sheet, bạn chỉ cần 1 ảnh tĩnh duy nhất cho mỗi file là game đã có thể hiển thị được rồi!
