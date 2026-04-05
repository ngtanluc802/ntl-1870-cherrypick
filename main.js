/* ---------------- CẤU HÌNH CHUNG ---------------- */
const API_BASE = "http://localhost:8080/api";
const PRODUCT_API = `${API_BASE}/products`;
const CATEGORY_API = `${API_BASE}/categories`;
const USER_API = `${API_BASE}/users`;

let categories = []; // Biến toàn cục lưu danh mục

document.addEventListener("DOMContentLoaded", function () {
    // Thứ tự quan trọng: Lấy danh mục XONG mới lấy Sách để tránh lỗi hiển thị
    fetchCategories().then(() => {
        fetchBooks();
        fetchUsers();
    });

    // Gán sự kiện cho các nút bấm
    document.getElementById("btnAddBook").addEventListener("click", addBook);
    document.getElementById("btnAddUser").addEventListener("click", addUser);
    document.getElementById("btnAddCategory").addEventListener("click", addCategory);
});

/* ---------------- DANH MỤC (CATEGORIES) ---------------- */

function fetchCategories() {
    return fetch(CATEGORY_API)
        .then(response => response.json())
        .then(data => {
            categories = data;
            displayCategories(data);
            populateCategoryDropdown();
        })
        .catch(error => console.error("Lỗi khi lấy danh mục:", error));
}

function displayCategories(data) {
    const categoryList = document.getElementById("categoryList");
    categoryList.innerHTML = "";
    data.forEach(category => {
        const desc = category.description || '';
        categoryList.innerHTML += `
            <tr>
                <td>${category.id}</td>
                <td>${category.name}</td>
                <td>${desc}</td>
                <td>
                    <button class="btn btn-warning" onclick="editCategory(${category.id}, '${category.name}', '${desc}')">Sửa</button>
                    <button class="btn btn-danger" onclick="deleteCategory(${category.id})">Xóa</button>
                </td>
            </tr>`;
    });
}

function populateCategoryDropdown() {
    const dropdown = document.getElementById("bookCategory");
    if (!dropdown) return;
    dropdown.innerHTML = '<option value="">Chọn danh mục</option>';
    categories.forEach(cat => {
        dropdown.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
    });
}

function addCategory() {
    const id = document.getElementById("categoryId").value;
    const categoryData = {
        name: document.getElementById("categoryName").value,
        description: document.getElementById("categoryDescription").value
    };

    if (!categoryData.name) return alert("Tên danh mục không được để trống!");

    const url = id ? `${CATEGORY_API}/${id}` : CATEGORY_API;
    const method = id ? "PUT" : "POST";

    fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(categoryData)
    })
    .then(() => {
        resetCategoryForm();
        fetchCategories();
    })
    .catch(err => alert("Lỗi danh mục: " + err));
}

function deleteCategory(id) {
    if(!confirm("Xóa danh mục này?")) return;
    fetch(`${CATEGORY_API}/${id}`, { method: "DELETE" }).then(() => fetchCategories());
}

function editCategory(id, name, desc) {
    document.getElementById("categoryId").value = id;
    document.getElementById("categoryName").value = name;
    document.getElementById("categoryDescription").value = desc;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetCategoryForm() {
    document.getElementById("categoryId").value = "";
    document.getElementById("categoryName").value = "";
    document.getElementById("categoryDescription").value = "";
}

/* ---------------- SÁCH (PRODUCTS) ---------------- */

function fetchBooks() {
    fetch(PRODUCT_API)
        .then(response => response.json())
        .then(data => displayBooks(data))
        .catch(error => console.error("Lỗi khi lấy sách:", error));
}

function displayBooks(books) {
    const bookList = document.getElementById("bookList");
    bookList.innerHTML = "";
    books.forEach(book => {
        // Tìm tên danh mục từ ID
        const category = categories.find(cat => cat.id == book.categoryId);
        const categoryName = category ? category.name : "Không có danh mục";

        bookList.innerHTML += `
            <tr>
                <td>${book.id}</td>
                <td>${book.name}</td>
                <td>${book.price}</td>
                <td>${book.description || ''}</td>
                <td>${categoryName}</td>
                <td>
                    <button class="btn btn-warning" onclick="editBook(${book.id}, '${book.name}', ${book.price}, '${book.description || ''}', ${book.categoryId || ''})">Sửa</button>
                    <button class="btn btn-danger" onclick="deleteBook(${book.id})">Xóa</button>
                </td>
            </tr>`;
    });
}

function addBook() {
    const id = document.getElementById("bookId").value;
    const catId = document.getElementById("bookCategory").value;
    const name = document.getElementById("bookName").value;
    const price = document.getElementById("bookPrice").value;

    // BƯỚC CHẶN QUAN TRỌNG:
    // Nếu catId là rỗng (đang chọn "Chọn danh mục") hoặc không phải là số
    if (!catId || isNaN(catId)) {
        alert("Lỗi: Bạn phải chọn một Danh mục thực sự trước khi thêm sách!");
        return;
    }

    if (!name || !price) {
        alert("Vui lòng nhập Tên và Giá sách!");
        return;
    }

    const bookData = {
        name: name,
        price: parseFloat(price),
        description: document.getElementById("bookDescription").value,
        categoryId: Number(catId) // Chuyển hẳn sang kiểu Number
    };

    const url = id ? `${PRODUCT_API}/${id}` : PRODUCT_API;
    const method = id ? "PUT" : "POST";

    console.log("Dữ liệu gửi đi:", bookData); // Kiểm tra ở Console xem categoryId là số hay chữ

    fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookData)
    })
    .then(res => {
        if(!res.ok) throw new Error("Server từ chối dữ liệu (Lỗi 400/500)");
        resetBookForm();
        fetchBooks();
        alert("Thành công!");
    })
    .catch(err => alert("Lỗi: " + err.message));
}

function deleteBook(id) {
    if(!confirm("Xóa sách này?")) return;
    fetch(`${PRODUCT_API}/${id}`, { method: "DELETE" }).then(() => fetchBooks());
}

function editBook(id, name, price, desc, catId) {
    document.getElementById("bookId").value = id;
    document.getElementById("bookName").value = name;
    document.getElementById("bookPrice").value = price;
    document.getElementById("bookDescription").value = desc;
    document.getElementById("bookCategory").value = catId;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetBookForm() {
    document.getElementById("bookId").value = "";
    document.getElementById("bookName").value = "";
    document.getElementById("bookPrice").value = "";
    document.getElementById("bookDescription").value = "";
    document.getElementById("bookCategory").value = "";
}

/* ---------------- NGƯỜI DÙNG (USERS) ---------------- */

function fetchUsers() {
    // Gọi đến Backend Spring Boot của bạn
    return fetch(USER_API)
        .then(response => {
            if (!response.ok) throw new Error("Không tìm thấy API User (404)");
            return response.json();
        })
        .then(data => displayUsers(data))
        .catch(error => {
            console.warn("Lưu ý: " + error.message);
            // Nếu lỗi, vẽ bảng rỗng để không bị lỗi giao diện
            displayUsers([]);
        });
}

function displayUsers(users) {
    const userList = document.getElementById("userList");
    userList.innerHTML = "";
    if (!users || users.length === 0) return;

    users.forEach(user => {
        // SỬA TẠI ĐÂY: Dùng user.dob thay vì user.dateOfBirth
        // Vì Java trả về định dạng dd/MM/yyyy nên ta có thể dùng trực tiếp hoặc format lại
        const dobDisplay = user.dob || "Chưa cập nhật";

        userList.innerHTML += `
            <tr>
                <td>${user.id}</td>
                <td>${user.fullName || "N/A"}</td> <td>${user.email}</td>
                <td><span class="badge bg-info text-dark">${user.role || 'USER'}</span></td>
                <td>${dobDisplay}</td>
                <td>${user.address || ""}</td>
                <td>${user.phoneNumber || ""}</td>
                <td>Hành động...</td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="editUser(${user.id}, '${user.fullName}', '${user.email}', '${user.role}', '${user.dob}', '${user.address}', '${user.phoneNumber}')">Sửa</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteUser(${user.id})">Xóa</button>
                </td>
            </tr>`;
    });
}

function addUser() {
    const userId = document.getElementById("userId").value;
    const name = document.getElementById("userName").value;
    const email = document.getElementById("userEmail").value;
    const password = document.getElementById("userPassword").value;

    if (!name || !email) {
        alert("Tên và Email là bắt buộc!");
        return;
    }

    const userData = {
        name: name,
        email: email,
        // Nếu thêm mới mà không nhập pass, mặc định là 123456
        password: password || "123456",
        role: document.getElementById("userRole").value || "USER",
        dateOfBirth: document.getElementById("userDateOfBirth").value || null,
        address: document.getElementById("userAddress").value || null,
        phoneNumber: document.getElementById("userPhoneNumber").value || null
    };

    const url = userId ? `${USER_API}/${userId}` : USER_API;
    const method = userId ? "PUT" : "POST";

    fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
    })
    .then(response => {
        if (!response.ok) throw new Error("Lỗi khi lưu người dùng");
        return response.json().catch(() => ({}));
    })
    .then(() => {
        alert(userId ? "Cập nhật thành công!" : "Thêm người dùng thành công!");
        resetUserForm();
        fetchUsers(); // Tải lại bảng
    })
    .catch(error => alert("Lỗi: " + error.message));
}

function deleteUser(id) {
    if (!confirm("Bạn có chắc chắn muốn xóa người dùng này?")) return;

    fetch(`${USER_API}/${id}`, { method: "DELETE" })
        .then(response => {
            if (!response.ok) throw new Error("Lỗi khi xóa");
            fetchUsers();
        })
        .catch(error => alert(error.message));
}

function editUser(id, name, email, role, dob, addr, phone) {
    document.getElementById("userId").value = id;
    document.getElementById("userName").value = name;
    document.getElementById("userEmail").value = email;
    document.getElementById("userPassword").value = ""; // Không hiện pass khi sửa
    document.getElementById("userRole").value = role;
    // Chuyển định dạng ngày để ô input date hiểu được (yyyy-mm-dd)
    document.getElementById("userDateOfBirth").value = dob ? dob.split("T")[0] : "";
    document.getElementById("userAddress").value = addr || "";
    document.getElementById("userPhoneNumber").value = phone || "";

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetUserForm() {
    const fields = ["userId", "userName", "userEmail", "userPassword", "userRole", "userDateOfBirth", "userAddress", "userPhoneNumber"];
    fields.forEach(f => document.getElementById(f).value = "");
}