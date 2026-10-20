---
name: api-rules
description: Quy định chuẩn hóa API Response và Exception Handling cho HospitalBE
always_on: true
---

# Quy định phát triển API cho HospitalBE

Mọi API được xây dựng trong dự án bắt buộc phải tuân thủ nghiêm ngặt các quy tắc sau:

## 1. Chuẩn hóa Response (Không dùng ResponseEntity)
- **Kiểu trả về (Return Type)** của các Controller method chỉ sử dụng duy nhất class [`ApiResponse<T>`](file:///e:/HospitalProject/HospitalManagement/HospitalBE/src/main/java/com/example/HospitalBE/common/response/ApiResponse.java).
- **TUYỆT ĐỐI KHÔNG SỬ DỤNG** `ResponseEntity<...>` hay `ResponseEntity<ApiResponse<...>>` trong Controller.
- Sử dụng factory method `ApiResponse.success(...)` để trả về kết quả thành công:
  ```java
  // Ví dụ ĐÚNG:
  @GetMapping("/{id}")
  public ApiResponse<UserResponse> getUserById(@PathVariable UUID id) {
      UserResponse response = userService.getUserById(id);
      return ApiResponse.success(200, "Get user successfully", response);
  }

  // Ví dụ SAI:
  @GetMapping("/{id}")
  public ResponseEntity<ApiResponse<UserResponse>> getUserById(@PathVariable UUID id) { ... } // KHÔNG DÙNG
  ```

## 2. Quản lý và xử lý ngoại lệ (Exception Handling)
- Khi có lỗi nghiệp vụ (business error) hoặc ngoại lệ xảy ra trong toàn bộ hệ thống (Controller, Service, Validator,...), **BẮT BUỘC ném exception qua class [`AppException`](file:///e:/HospitalProject/HospitalManagement/HospitalBE/src/main/java/com/example/HospitalBE/common/exception/AppException.java)**.
- Kết hợp với [`ErrorCode`](file:///e:/HospitalProject/HospitalManagement/HospitalBE/src/main/java/com/example/HospitalBE/common/constant/ErrorCode.java) tương ứng:
  ```java
  // Ví dụ:
  throw new AppException(ErrorCode.USER_NOT_FOUND);
  ```
- **Không tự ý try-catch** rồi trả về response lỗi thủ công qua `ResponseEntity` trong Controller. Mọi ngoại lệ `AppException` sẽ được bắt và chuẩn hóa tự động qua [`GlobalExceptionHandler`](file:///e:/HospitalProject/HospitalManagement/HospitalBE/src/main/java/com/example/HospitalBE/common/exception/GlobalExceptionHandler.java).
