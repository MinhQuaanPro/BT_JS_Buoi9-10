/**
 * Validation Module
 * Kiểm tra và validate dữ liệu form
 */

const Validator = {
    /**
     * Kiểm tra tài khoản (4-6 ký số)
     */
    validateAccount(account) {
        if (!account || account.trim() === '') {
            return { valid: false, message: 'Tài khoản không được để trống' };
        }
        if (!/^\d{4,6}$/.test(account)) {
            return { valid: false, message: 'Tài khoản phải có 4-6 ký số' };
        }
        return { valid: true, message: '' };
    },

    /**
     * Kiểm tra họ tên (chỉ chứa chữ)
     */
    validateFullName(fullName) {
        if (!fullName || fullName.trim() === '') {
            return { valid: false, message: 'Họ tên không được để trống' };
        }
        if (!/^[a-zA-ZÀ-Ỹà-ỹ\s]+$/.test(fullName)) {
            return { valid: false, message: 'Họ tên chỉ được chứa chữ cái' };
        }
        if (fullName.trim().length < 5) {
            return { valid: false, message: 'Họ tên phải có ít nhất 5 ký tự' };
        }
        return { valid: true, message: '' };
    },

    /**
     * Kiểm tra email
     */
    validateEmail(email) {
        if (!email || email.trim() === '') {
            return { valid: false, message: 'Email không được để trống' };
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return { valid: false, message: 'Email không đúng định dạng' };
        }
        return { valid: true, message: '' };
    },

    /**
     * Kiểm tra mật khẩu (6-10 ký tự, có số, chữ HOA, ký tự đặc biệt)
     */
    /**
 * Kiểm tra mật khẩu
 * isUpdate: true khi đang update (cho phép để trống)
 */
validatePassword(password, isUpdate = false) {
    // Khi update, nếu password rỗng thì bỏ qua (giữ nguyên password cũ)
    if (!password || password.trim() === '') {
        if (isUpdate) {
            return { valid: true, message: '' };
        }
        return { valid: false, message: 'Mật khẩu không được để trống' };
    }
    
    if (password.length < 6 || password.length > 10) {
        return { valid: false, message: 'Mật khẩu phải từ 6-10 ký tự' };
    }
    if (!/\d/.test(password)) {
        return { valid: false, message: 'Phải có ít nhất 1 ký tự số' };
    }
    if (!/[A-Z]/.test(password)) {
        return { valid: false, message: 'Phải có ít nhất 1 chữ in hoa' };
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        return { valid: false, message: 'Phải có ít nhất 1 ký tự đặc biệt' };
    }
    
    return { valid: true, message: '' };
},

    /**
     * Kiểm tra ngày làm (YYYY-MM-DD từ input type="date")
     */
    validateStartDate(dateString) {
        if (!dateString || dateString.trim() === '') {
            return { valid: false, message: 'Ngày làm không được để trống' };
        }
        
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            return { valid: false, message: 'Ngày không hợp lệ' };
        }

        return { valid: true, message: '' };
    },

   /**
 * Kiểm tra lương cơ bản (1M - 100M)
 */
validateBaseSalary(salary) {
    if (!salary || salary.trim() === '') {
        return { valid: false, message: 'Lương không được để trống' };
    }

    // Loại bỏ TẤT CẢ dấu chấm, phẩy, khoảng trắng
    const cleanSalary = salary.toString().replace(/[.,\s]/g, '');
    const numSalary = parseFloat(cleanSalary);

    if (isNaN(numSalary)) {
        return { valid: false, message: 'Lương phải là số' };
    }
    
    // TĂNG GIỚI HẠN LÊN 100 TRIỆU
    if (numSalary < 1000000 || numSalary > 100000000) {
        return { valid: false, message: 'Lương: 1M - 100M VNĐ' };
    }

    return { valid: true, message: '' };
},

    /**
     * Kiểm tra chức vụ
     */
    validatePosition(position) {
        const validPositions = ['GiamDoc', 'TruongPhong', 'NhanVien'];
        if (!position || position.trim() === '') {
            return { valid: false, message: 'Vui lòng chọn chức vụ' };
        }
        if (!validPositions.includes(position)) {
            return { valid: false, message: 'Chức vụ không hợp lệ' };
        }
        return { valid: true, message: '' };
    },

    /**
     * Kiểm tra giờ làm (80-200)
     */
    validateWorkingHours(hours) {
        if (!hours || hours.toString().trim() === '') {
            return { valid: false, message: 'Giờ làm không được để trống' };
        }

        const numHours = parseInt(hours);
        if (isNaN(numHours)) {
            return { valid: false, message: 'Giờ làm phải là số' };
        }
        if (numHours < 80 || numHours > 200) {
            return { valid: false, message: 'Giờ làm: 80-200' };
        }

        return { valid: true, message: '' };
    },

    /**
     * Validate toàn bộ form
     */
    validateForm(data, isUpdate = false) {
    const errors = {};
    let isValid = true;

    const validations = {
        account: this.validateAccount(data.account),
        fullName: this.validateFullName(data.fullName),
        email: this.validateEmail(data.email),
        password: this.validatePassword(data.password, isUpdate),
        startDate: this.validateStartDate(data.startDate),
        baseSalary: this.validateBaseSalary(data.baseSalary),
        position: this.validatePosition(data.position),
        workingHours: this.validateWorkingHours(data.workingHours)
    };

    for (const [field, result] of Object.entries(validations)) {
        if (!result.valid) {
            isValid = false;
            errors[field] = result.message;
        }
    }

    return { isValid, errors };
},

    /**
     * Hiển thị lỗi lên form
     */
    showErrors(errors) {
        // Xóa lỗi cũ
        document.querySelectorAll('.invalid-feedback').forEach(el => {
            el.textContent = '';
        });
        document.querySelectorAll('.is-invalid').forEach(el => {
            el.classList.remove('is-invalid');
        });

        // Hiển thị lỗi mới
        for (const [field, message] of Object.entries(errors)) {
            const inputEl = document.getElementById(field);
            if (inputEl) {
                const formGroup = inputEl.closest('.col-md-6') || inputEl.parentElement;
                const feedbackEl = formGroup.querySelector('.invalid-feedback');
                
                if (feedbackEl) {
                    feedbackEl.textContent = message;
                    inputEl.classList.add('is-invalid');
                }
            }
        }
    },

    /**
     * Xóa tất cả lỗi
     */
    clearErrors() {
        document.querySelectorAll('.is-invalid').forEach(el => {
            el.classList.remove('is-invalid');
        });
        document.querySelectorAll('.invalid-feedback').forEach(el => {
            el.textContent = '';
        });
    }
};