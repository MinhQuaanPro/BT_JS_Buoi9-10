/**
 * Main Application
 * Quản lý logic chính của ứng dụng
 */

// Global variables
let employees = [];
let employeeModal = null;

/**
 * Khởi tạo ứng dụng
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 App initializing...');
    
    // Initialize Bootstrap Modal
    const modalElement = document.getElementById('addModal');
    if (modalElement) {
        employeeModal = new bootstrap.Modal(modalElement, {
            backdrop: 'static',
            keyboard: false
        });
        console.log('✅ Modal initialized');
    }

    // Load data
    loadFromStorage();
    
    // Render table
    renderTable();
    
    // Setup event listeners
    setupEventListeners();
    
    console.log('✅ App initialized successfully');
    console.log('📊 Loaded', employees.length, 'employees');
});

/**
 * Setup các event listeners
 */
function setupEventListeners() {
    // Nút lưu employee
    const btnSave = document.getElementById('btnSaveEmployee');
    if (btnSave) {
        btnSave.addEventListener('click', handleFormSubmit);
    }

    // Search input
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            handleSearch(this.value);
        });
    }

    // Form reset khi đóng modal
    const modalElement = document.getElementById('addModal');
    if (modalElement) {
        modalElement.addEventListener('hidden.bs.modal', function() {
            resetForm();
        });
    }
}

/**
 * Xử lý submit form (HỖ TRỢ CẢ ADD VÀ UPDATE)
 */
function handleFormSubmit() {
    console.log('📝 Form submit triggered');
    
    const formData = getFormData();
    console.log('📦 Form ', formData);

    // Kiểm tra xem đang add hay update
    const employeeIndex = document.getElementById('employeeIndex').value;
    const isUpdate = employeeIndex !== '-1';
    
    // Validate (truyền isUpdate để validator biết có bỏ qua password không)
    const validation = Validator.validateForm(formData, isUpdate);
    
    if (!validation.isValid) {
        console.error('❌ Validation failed:', validation.errors);
        Validator.showErrors(validation.errors);
        
        // Hiển thị lỗi chi tiết
        const errorMessages = Object.values(validation.errors).join('\n');
        alert('⚠️ Vui lòng kiểm tra lại thông tin!\n\n' + errorMessages);
        return;
    }

    // Xử lý theo loại thao tác
    if (isUpdate) {
        updateEmployee(parseInt(employeeIndex), formData);
    } else {
        addEmployee(formData);
    }
}

/**
 * Thêm nhân viên mới
 */
function addEmployee(formData) {
    const employee = new Employee(
        formData.account,
        formData.fullName,
        formData.email,
        formData.password,
        formData.startDate,
        formData.baseSalary,
        formData.position,
        formData.workingHours
    );

    console.log('✅ Employee created:', employee);

    employees.push(employee);
    saveToStorage();
    renderTable();
    
    // Đóng modal
    if (employeeModal) {
        employeeModal.hide();
    }
    
    alert('✅ Thêm nhân viên thành công!');
}

/**
 * Cập nhật nhân viên (FIX: giữ nguyên password nếu để trống)
 */
function updateEmployee(index, formData) {
    const employee = employees[index];
    
    if (!employee) {
        alert('❌ Không tìm thấy nhân viên!');
        return;
    }

    // Cập nhật các field
    employee.account = formData.account;
    employee.fullName = formData.fullName;
    employee.email = formData.email;
    
    // ⭐ QUAN TRỌNG: Chỉ update password nếu có nhập mới
    if (formData.password && formData.password.trim() !== '') {
        employee.password = formData.password;
    }
    // Nếu để trống → giữ nguyên password cũ
    
    employee.startDate = formData.startDate;
    employee.baseSalary = employee.parseSalary(formData.baseSalary);
    employee.position = formData.position;
    employee.workingHours = parseInt(formData.workingHours);
    
    // Recalculate các giá trị phụ thuộc
    employee.totalSalary = employee.calculateTotalSalary();
    employee.employeeType = employee.classifyEmployee();

    console.log('✅ Employee updated:', employee);

    saveToStorage();
    renderTable();
    
    // Đóng modal
    if (employeeModal) {
        employeeModal.hide();
    }
    
    alert('✅ Cập nhật nhân viên thành công!');
}

/**
 * Lấy dữ liệu từ form
 */
function getFormData() {
    return {
        account: document.getElementById('account')?.value.trim() || '',
        fullName: document.getElementById('fullName')?.value.trim() || '',
        email: document.getElementById('email')?.value.trim() || '',
        password: document.getElementById('password')?.value.trim() || '',
        startDate: document.getElementById('startDate')?.value || '',
        baseSalary: document.getElementById('baseSalary')?.value.trim() || '',
        position: document.getElementById('position')?.value || '',
        workingHours: document.getElementById('workingHours')?.value.trim() || ''
    };
}

/**
 * Render bảng nhân viên
 */
function renderTable(data = employees) {
    const tbody = document.getElementById('tableBody');
    const emptyState = document.getElementById('emptyState');
    const table = document.getElementById('employeeTable');
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (data.length === 0) {
        if (table) table.classList.add('d-none');
        if (emptyState) emptyState.classList.remove('d-none');
        return;
    }
    
    if (table) table.classList.remove('d-none');
    if (emptyState) emptyState.classList.add('d-none');
    
    data.forEach((emp, index) => {
        const row = createEmployeeRow(emp, index);
        tbody.appendChild(row);
    });
}

/**
 * Tạo row cho employee
 */
function createEmployeeRow(employee, index) {
    const row = document.createElement('tr');
    row.className = 'fade-in';
    
    const positionNames = {
        'GiamDoc': 'Giám đốc',
        'TruongPhong': 'Trưởng phòng',
        'NhanVien': 'Nhân viên'
    };
    
    const typeNames = {
        'XuatSac': 'Xuất sắc',
        'Gioi': 'Giỏi',
        'Kha': 'Khá',
        'TrungBinh': 'Trung bình'
    };
    
    row.innerHTML = `
        <td><strong>${employee.account}</strong></td>
        <td>${employee.fullName}</td>
        <td>${employee.email}</td>
        <td>${employee.formatDate(employee.startDate)}</td>
        <td><span class="badge badge-${employee.position.toLowerCase()}">${positionNames[employee.position]}</span></td>
        <td><strong>${employee.formatCurrency()}</strong></td>
        <td><span class="badge badge-${employee.employeeType.toLowerCase()}">${typeNames[employee.employeeType]}</span></td>
        <td class="text-center">
            <button class="btn btn-sm btn-warning me-1" onclick="editEmployee(${employee.id})" title="Sửa">
                <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-sm btn-danger" onclick="deleteEmployee(${employee.id})" title="Xóa">
                <i class="bi bi-trash"></i>
            </button>
        </td>
    `;
    
    return row;
}

/**
 * Reset form về trạng thái ban đầu
 */
function resetForm() {
    const form = document.getElementById('employeeForm');
    if (form) {
        form.reset();
        document.getElementById('employeeIndex').value = '-1';
        Validator.clearErrors();
    }
    
    // Reset title modal
    document.getElementById('modalTitle').innerHTML = 
        '<i class="bi bi-person-plus-fill me-2"></i>Thêm nhân viên mới';
}

/**
 * Lưu vào localStorage
 */
function saveToStorage() {
    try {
        const data = employees.map(emp => emp.toObject());
        localStorage.setItem('employees', JSON.stringify(data));
        console.log('💾 Saved to localStorage');
    } catch (err) {
        console.error('🚫 Cannot save to localStorage:', err);
    }
}

/**
 * Load từ localStorage
 */
function loadFromStorage() {
    try {
        const data = localStorage.getItem('employees');
        if (data) {
            const parsed = JSON.parse(data);
            employees = parsed.map(obj => Employee.fromObject(obj));
            console.log('📂 Loaded', employees.length, 'employees from localStorage');
        }
    } catch (err) {
        console.error('🚫 Cannot load from localStorage:', err);
        employees = [];
    }
}

/**
 * Tìm kiếm nhân viên
 */
function handleSearch(query) {
    const lowerQuery = query.toLowerCase();
    const filtered = employees.filter(emp => 
        emp.account.toLowerCase().includes(lowerQuery) ||
        emp.fullName.toLowerCase().includes(lowerQuery) ||
        emp.email.toLowerCase().includes(lowerQuery)
    );
    renderTable(filtered);
}

/**
 * Xóa nhân viên
 */
function deleteEmployee(id) {
    if (confirm('⚠️ Bạn có chắc muốn xóa nhân viên này?')) {
        employees = employees.filter(emp => emp.id !== id);
        saveToStorage();
        renderTable();
        alert('✅ Đã xóa nhân viên');
    }
}

/**
 * Sửa nhân viên (EDIT) - FIX: để trống password
 */
function editEmployee(id) {
    const emp = employees.find(e => e.id === id);
    if (!emp) {
        console.error('❌ Employee not found:', id);
        return;
    }
    
    // Fill form với dữ liệu hiện tại
    document.getElementById('account').value = emp.account;
    document.getElementById('fullName').value = emp.fullName;
    document.getElementById('email').value = emp.email;
    
    // ⭐ QUAN TRỌNG: Để trống password khi edit (không bắt nhập lại)
    document.getElementById('password').value = '';
    document.getElementById('password').placeholder = 'Để trống nếu không đổi';
    
    document.getElementById('startDate').value = emp.startDate;
    document.getElementById('baseSalary').value = emp.baseSalary.toLocaleString('vi-VN');
    document.getElementById('position').value = emp.position;
    document.getElementById('workingHours').value = emp.workingHours;
    
    // Set index để biết đang update
    const index = employees.findIndex(e => e.id === id);
    document.getElementById('employeeIndex').value = index;
    
    // Update title modal
    document.getElementById('modalTitle').innerHTML = 
        '<i class="bi bi-pencil-square me-2"></i>Cập nhật nhân viên';
    
    // Clear validation errors cũ
    Validator.clearErrors();
    
    // Show modal
    if (employeeModal) {
        employeeModal.show();
    } else {
        // Fallback nếu modal chưa được init
        const modalEl = document.getElementById('addModal');
        if (modalEl) {
            const modal = new bootstrap.Modal(modalEl);
            modal.show();
        }
    }
}

// Export functions for global access (nếu cần)
window.app = {
    addEmployee,
    updateEmployee,
    deleteEmployee,
    editEmployee,
    renderTable,
    resetForm
};