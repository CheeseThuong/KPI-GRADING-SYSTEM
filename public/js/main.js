// main.js - Tập tin này chứa mã JavaScript tùy chỉnh cho ứng dụng.

// Hàm để hiển thị thông báo
function showAlert(message) {
    alert(message);
}

// Hàm để xử lý sự kiện khi người dùng nhấn nút tạo giảng viên
document.getElementById('create-lecturer-btn').addEventListener('click', function() {
    const name = document.getElementById('lecturer-name').value;
    const department = document.getElementById('lecturer-department').value;

    if (name && department) {
        // Gửi yêu cầu tạo giảng viên đến máy chủ
        fetch('/lecturers', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, department }),
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showAlert('Giảng viên đã được tạo thành công!');
                window.location.reload(); // Tải lại trang
            } else {
                showAlert('Có lỗi xảy ra: ' + data.message);
            }
        })
        .catch(error => {
            showAlert('Có lỗi xảy ra: ' + error.message);
        });
    } else {
        showAlert('Vui lòng điền đầy đủ thông tin!');
    }
});

// Hàm để xử lý sự kiện khi người dùng nhấn nút đánh giá KPI
document.getElementById('evaluate-kpi-btn').addEventListener('click', function() {
    const kpiData = {
        lecturer_name: document.getElementById('kpi-lecturer-name').value,
        teaching_hours: document.getElementById('kpi-teaching-hours').value,
        research_papers: document.getElementById('kpi-research-papers').value,
    };

    // Gửi yêu cầu đánh giá KPI đến máy chủ
    fetch('/kpis/evaluate', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(kpiData),
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert('Đánh giá KPI thành công!');
            window.location.reload(); // Tải lại trang
        } else {
            showAlert('Có lỗi xảy ra: ' + data.message);
        }
    })
    .catch(error => {
        showAlert('Có lỗi xảy ra: ' + error.message);
    });
});