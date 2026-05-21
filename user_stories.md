# PRODUCT BACKLOG: AI-AGENCY-OS (NPM PACKAGE)

## MÔ TẢ TỔNG QUAN
Một CLI & Web Framework điều phối các AI Agents (như Coder, Tester, Security) để tự động hóa quy trình phát triển phần mềm. Hệ thống sử dụng một "Leader IT" (LLM JSON Router) để phân rã yêu cầu bằng ngôn ngữ tự nhiên, sau đó điều phối các tiến trình `claude-code` chạy độc lập tại các thư mục dự án thông qua `node-pty`.

---

## EPIC 1: KHỞI TẠO VÀ CẤU HÌNH (CLI & CONFIG)

### US 1.1: Khởi động hệ thống qua NPM
**Là** một Software Engineer,
**Tôi muốn** có thể khởi động toàn bộ hệ thống (gồm cả lõi xử lý và giao diện Web) chỉ bằng một câu lệnh CLI global (vd: `ai-agency start`),
**Để** tôi có thể bắt đầu làm việc ngay lập tức mà không phải setup môi trường phức tạp.

**Acceptance Criteria (AC):**
* [ ] Chạy lệnh `npm install -g <tên-package>` thành công.
* [ ] Lệnh `ai-agency start` tự động khởi chạy backend Node.js (cổng `5600`) và Web UI.
* [ ] Tự động mở trình duyệt mặc định trỏ tới `http://localhost:3000`.

### US 1.2: Tự động nhận diện cấu hình Model
**Là** hệ thống quản lý (Core Engine),
**Tôi muốn** đọc được file `settings.json` global của Claude Code trên máy người dùng,
**Để** nhận diện các model hiện có (Haiku, Sonnet, Opus) và gán tự động cho các Role tương ứng.

**AC:**
* [ ] Hệ thống đọc thành công file cấu hình mặc định của Claude Code trên macOS/Linux/Windows.
* [ ] Map các model vào các Role mặc định: `Coder -> sonnet`, `Security -> opus`, `Tester -> haiku`.
* [ ] Báo lỗi ra terminal nếu không tìm thấy cấu hình hoặc `claude` chưa được login.

---

## EPIC 2: GIAO DIỆN ĐIỀU PHỐI (WEB UI)

### US 2.1: Hiển thị sơ đồ Tree Agents
**Là** người dùng,
**Tôi muốn** nhìn thấy một giao diện trực quan (Visual Tree) hiển thị các vị trí AI (Leader, Coder, Security, DevOps),
**Để** tôi dễ dàng hình dung cấu trúc tổ chức và trạng thái rảnh/bận của hệ thống.

**AC:**
* [ ] Giao diện có node gốc là "Leader IT".
* [ ] Các node con là các Agent thực thi.
* [ ] Mỗi node hiển thị trạng thái (Idle, Thinking, Coding, Reviewing).

### US 2.2: Nhập yêu cầu bằng ngôn ngữ tự nhiên
**Là** người dùng,
**Tôi muốn** có một ô input chat trên Web UI để gõ yêu cầu tổng quát (vd: "Fix lỗi font dự án TermX"),
**Để** giao việc cho toàn bộ hệ thống mà không cần biết chính xác dự án nằm ở đường dẫn nào.

**AC:**
* [ ] Ô input hỗ trợ text đa dòng.
* [ ] Khi submit, gửi payload về backend và hiển thị trạng thái "Leader IT đang phân tích...".

---

## EPIC 3: BỘ ĐỊNH TUYẾN LEADER IT (ROUTER/PLANNER)

### US 3.1: Phân tích ngữ nghĩa và tạo JSON Plan
**Là** Leader IT Agent,
**Tôi muốn** nhận câu lệnh từ người dùng và sử dụng OpenAI SDK (gọi gpt-4o-mini hoặc tương đương),
**Để** trả về một bảng phân rã công việc (Task List) theo đúng chuẩn JSON Schema (Structured Output).

**AC:**
* [ ] Sử dụng `response_format: { type: "json_object" }`.
* [ ] Nhận diện chính xác thư mục (path) của dự án dựa trên keyword trong câu lệnh của người dùng.
* [ ] JSON trả về phải chứa mảng `tasks`, mỗi task có: `role`, `model`, `path`, `instruction`, `priority`.

---

## EPIC 4: THỰC THI WORKFLOW (EXECUTOR)

### US 4.1: Khởi tạo Terminal ảo cho Agent
**Là** Core Engine,
**Tôi muốn** đọc từng task từ JSON Plan và khởi tạo một terminal ảo bằng `node-pty` tại đúng đường dẫn (`path`) của dự án đó,
**Để** mở một môi trường làm việc độc lập cho Claude Code.

**AC:**
* [ ] Spawn thành công shell và di chuyển (cd) vào đúng `path`.
* [ ] Kích hoạt lệnh `claude` thành công trong `node-pty`.

### US 4.2: Tự động cấu hình Model và Bơm lệnh (Injecting)
**Là** Core Engine,
**Tôi muốn** tự động gõ lệnh chọn model (vd: `/model sonnet`) và dán `instruction` vào terminal ảo,
**Để** Agent bắt đầu làm việc đúng vai trò mà không cần thao tác tay của con người.

**AC:**
* [ ] Gửi thành công chuỗi `/model <model-tương-ứng>\n` vào stdin của terminal ảo.
* [ ] Đợi Claude Code phản hồi (delay hoặc bắt regex stream log).
* [ ] Gửi tiếp chuỗi `<instruction-của-task>\n` vào stdin.

---

## EPIC 5: GIÁM SÁT VÀ PHẢN HỒI (OBSERVABILITY)

### US 5.1: Truyền Stream Log theo thời gian thực
**Là** người dùng,
**Tôi muốn** thấy từng dòng log, màu sắc, thanh tiến trình của Claude Code hiển thị realtime trên Web UI tại đúng Node của Agent đang làm việc,
**Để** tôi theo dõi sát sao quá trình code/test/sửa lỗi.

**AC:**
* [ ] Backend tóm được `stdout` từ `node-pty` và gửi qua Socket.io.
* [ ] Frontend sử dụng `Xterm.js` hoặc component tương tự để render chính xác ANSI escape codes (đảm bảo không bị vỡ font hay mất màu).

### US 5.2: Thông báo hoàn thành và chuyển bước
**Là** Core Engine,
**Tôi muốn** nhận biết khi một Agent hoàn thành task (thông qua keyword kết thúc hoặc prompt trả về của Claude),
**Để** tự động kết thúc session đó và kích hoạt Agent tiếp theo theo `priority` (vd: Coder xong thì gọi Security).

**AC:**
* [ ] Xử lý logic vòng lặp đợi các task tuần tự hoặc song song an toàn.
* [ ] Cập nhật trạng thái Node trên Web UI từ "Coding" sang "Done".