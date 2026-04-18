/**
 * Employee Class
 * Định nghĩa đối tượng nhân viên
 */

class Employee {
    constructor(account, fullName, email, password, startDate, baseSalary, position, workingHours) {
        this.id = Date.now();
        this.account = account;
        this.fullName = fullName;
        this.email = email;
        this.password = password;
        this.startDate = startDate;
        this.baseSalary = this.parseSalary(baseSalary);
        this.position = position;
        this.workingHours = parseInt(workingHours);
        this.totalSalary = this.calculateTotalSalary();
        this.employeeType = this.classifyEmployee();
    }

   
   /**
 * Parse lương từ string (loại bỏ dấu phẩy/chấm)
 */
parseSalary(salaryStr) {
    if (typeof salaryStr === 'number') return salaryStr;
    if (!salaryStr) return 0;
    
    // Loại bỏ TẤT CẢ dấu chấm, phẩy, khoảng trắng
    const clean = salaryStr.toString().replace(/[.,\s]/g, '');
    return parseFloat(clean) || 0;
}

    /**
     * Tính tổng lương theo chức vụ
     * Giám đốc: x3, Trưởng phòng: x2, Nhân viên: x1
     */
    calculateTotalSalary() {
        const multipliers = {
            'GiamDoc': 3,
            'TruongPhong': 2,
            'NhanVien': 1
        };
        return this.baseSalary * (multipliers[this.position] || 1);
    }

    /**
     * Xếp loại nhân viên dựa trên giờ làm
     */
    classifyEmployee() {
        if (this.workingHours >= 192) return 'XuatSac';
        if (this.workingHours >= 176) return 'Gioi';
        if (this.workingHours >= 160) return 'Kha';
        return 'TrungBinh';
    }

    /**
     * Lấy tên chức vụ tiếng Việt
     */
    getPositionName() {
        const positions = {
            'GiamDoc': 'Giám đốc',
            'TruongPhong': 'Trưởng phòng',
            'NhanVien': 'Nhân viên'
        };
        return positions[this.position] || this.position;
    }

    /**
     * Lấy tên loại nhân viên tiếng Việt
     */
    getEmployeeTypeName() {
        const types = {
            'XuatSac': 'Xuất sắc',
            'Gioi': 'Giỏi',
            'Kha': 'Khá',
            'TrungBinh': 'Trung bình'
        };
        return types[this.employeeType] || this.employeeType;
    }

    /**
     * Format tiền tệ
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount || this.totalSalary);
    }

    /**
     * Format ngày tháng
     */
    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN');
    }

    /**
     * Chuyển thành object
     */
    toObject() {
        return {
            id: this.id,
            account: this.account,
            fullName: this.fullName,
            email: this.email,
            password: this.password,
            startDate: this.startDate,
            baseSalary: this.baseSalary,
            position: this.position,
            workingHours: this.workingHours,
            totalSalary: this.totalSalary,
            employeeType: this.employeeType
        };
    }

    /**
     * Tạo instance từ object
     */
    static fromObject(obj) {
        const emp = new Employee(
            obj.account,
            obj.fullName,
            obj.email,
            obj.password,
            obj.startDate,
            obj.baseSalary,
            obj.position,
            obj.workingHours
        );
        emp.id = obj.id;
        emp.totalSalary = obj.totalSalary;
        emp.employeeType = obj.employeeType;
        return emp;
    }
}