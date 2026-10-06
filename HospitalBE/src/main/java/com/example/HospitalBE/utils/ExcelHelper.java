package com.example.HospitalBE.utils;

import com.example.HospitalBE.doctor.dto.request.DoctorImportRequest;
import com.example.HospitalBE.cashier.dto.request.CashierCreateRequest;
import com.example.HospitalBE.department_manager.dto.request.DepartmentManagerCreateRequest;
import com.example.HospitalBE.model.enums.user.Gender;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

public class ExcelHelper {

    public static String TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

    public static boolean hasExcelFormat(MultipartFile file) {
        return TYPE.equals(file.getContentType()) || file.getOriginalFilename().endsWith(".xlsx");
    }

    public static List<DoctorImportRequest> excelToDoctors(InputStream is) {
        try {
            Workbook workbook = new XSSFWorkbook(is);
            Sheet sheet = workbook.getSheetAt(0);
            Iterator<Row> rows = sheet.iterator();

            List<DoctorImportRequest> requests = new ArrayList<>();
            DataFormatter formatter = new DataFormatter();

            int rowNumber = 0;
            while (rows.hasNext()) {
                Row currentRow = rows.next();
                if (rowNumber == 0) {
                    rowNumber++;
                    continue;
                }

                boolean isEmptyRow = true;
                for (int c = 0; c < 11; c++) {
                    if (currentRow.getCell(c) != null && currentRow.getCell(c).getCellType() != CellType.BLANK) {
                        isEmptyRow = false;
                        break;
                    }
                }
                if (isEmptyRow) {
                    break;
                }

                DoctorImportRequest req = new DoctorImportRequest();
                req.setFullName(formatter.formatCellValue(currentRow.getCell(0)));
                req.setEmail(formatter.formatCellValue(currentRow.getCell(1)));
                req.setPhone(formatter.formatCellValue(currentRow.getCell(2)));

                Cell dateCell = currentRow.getCell(3);
                if (dateCell != null) {
                    if (dateCell.getCellType() == CellType.NUMERIC && DateUtil.isCellDateFormatted(dateCell)) {
                        req.setDateOfBirth(dateCell.getDateCellValue().toInstant().atZone(ZoneId.systemDefault()).toLocalDateTime());
                    } else if (dateCell.getCellType() == CellType.STRING) {
                        try {
                            String dateStr = dateCell.getStringCellValue();
                            req.setDateOfBirth(java.time.LocalDate.parse(dateStr).atStartOfDay());
                        } catch (Exception e) {
                            req.setDateOfBirth(null);
                        }
                    } else {
                        req.setDateOfBirth(null);
                    }
                } else {
                    req.setDateOfBirth(null);
                }

                String genderStr = formatter.formatCellValue(currentRow.getCell(4));
                try {
                    req.setGender(Gender.valueOf(genderStr.toUpperCase()));
                } catch (Exception e) {
                    req.setGender(null);
                }

                req.setAddress(formatter.formatCellValue(currentRow.getCell(5)));
                req.setSpecialty(formatter.formatCellValue(currentRow.getCell(6)));
                req.setLicenseNumber(formatter.formatCellValue(currentRow.getCell(7)));
                
                try {
                    String expStr = formatter.formatCellValue(currentRow.getCell(8));
                    req.setExperienceYears(expStr.isEmpty() ? null : Integer.parseInt(expStr));
                } catch (Exception e) {
                    req.setExperienceYears(null);
                }

                try {
                    String hoursStr = formatter.formatCellValue(currentRow.getCell(9));
                    req.setMonthlyTargetHours(hoursStr.isEmpty() ? null : Integer.parseInt(hoursStr));
                } catch (Exception e) {
                    req.setMonthlyTargetHours(null);
                }

                req.setDepartmentName(formatter.formatCellValue(currentRow.getCell(10)));

                requests.add(req);
                rowNumber++;
                
                if (rowNumber > 500) {
                    break;
                }
            }
            workbook.close();
            return requests;
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse Excel file: " + e.getMessage());
        }
    }

    public static List<CashierCreateRequest> excelToCashiers(InputStream is) {
        try {
            Workbook workbook = new XSSFWorkbook(is);
            Sheet sheet = workbook.getSheetAt(0);
            Iterator<Row> rows = sheet.iterator();

            List<CashierCreateRequest> requests = new ArrayList<>();
            DataFormatter formatter = new DataFormatter();

            int rowNumber = 0;
            while (rows.hasNext()) {
                Row currentRow = rows.next();
                if (rowNumber == 0) {
                    rowNumber++;
                    continue;
                }

                boolean isEmptyRow = true;
                for (int c = 0; c < 8; c++) {
                    if (currentRow.getCell(c) != null && currentRow.getCell(c).getCellType() != CellType.BLANK) {
                        isEmptyRow = false;
                        break;
                    }
                }
                if (isEmptyRow) {
                    break;
                }

                CashierCreateRequest req = new CashierCreateRequest();
                req.setFullName(formatter.formatCellValue(currentRow.getCell(0)));
                req.setEmail(formatter.formatCellValue(currentRow.getCell(1)));
                req.setPhone(formatter.formatCellValue(currentRow.getCell(2)));

                Cell dateCell = currentRow.getCell(3);
                if (dateCell != null) {
                    if (dateCell.getCellType() == CellType.NUMERIC && DateUtil.isCellDateFormatted(dateCell)) {
                        req.setDateOfBirth(dateCell.getDateCellValue().toInstant().atZone(ZoneId.systemDefault()).toLocalDateTime());
                    } else if (dateCell.getCellType() == CellType.STRING) {
                        try {
                            String dateStr = dateCell.getStringCellValue();
                            req.setDateOfBirth(java.time.LocalDate.parse(dateStr).atStartOfDay());
                        } catch (Exception e) {
                            req.setDateOfBirth(null);
                        }
                    } else {
                        req.setDateOfBirth(null);
                    }
                } else {
                    req.setDateOfBirth(null);
                }

                String genderStr = formatter.formatCellValue(currentRow.getCell(4));
                try {
                    req.setGender(Gender.valueOf(genderStr.toUpperCase()));
                } catch (Exception e) {
                    req.setGender(null);
                }

                req.setAddress(formatter.formatCellValue(currentRow.getCell(5)));
                req.setEmployeeCode(formatter.formatCellValue(currentRow.getCell(6)));
                
                String avatarUrlStr = formatter.formatCellValue(currentRow.getCell(7));
                if (avatarUrlStr != null && !avatarUrlStr.trim().isEmpty()) {
                    req.setAvatarUrl(avatarUrlStr.trim());
                }
                requests.add(req);
                rowNumber++;
                if (rowNumber > 500) {
                    break;
                }
            }
            workbook.close();
            return requests;
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse Excel file: " + e.getMessage());
        }
    }

    public static List<DepartmentManagerCreateRequest> excelToDepartmentManagers(InputStream is) {
        try {
            Workbook workbook = new XSSFWorkbook(is);
            Sheet sheet = workbook.getSheetAt(0);
            Iterator<Row> rows = sheet.iterator();

            List<DepartmentManagerCreateRequest> requests = new ArrayList<>();
            DataFormatter formatter = new DataFormatter();

            int rowNumber = 0;
            while (rows.hasNext()) {
                Row currentRow = rows.next();
                if (rowNumber == 0) {
                    rowNumber++;
                    continue;
                }

                boolean isEmptyRow = true;
                for (int c = 0; c < 9; c++) {
                    if (currentRow.getCell(c) != null && currentRow.getCell(c).getCellType() != CellType.BLANK) {
                        isEmptyRow = false;
                        break;
                    }
                }
                if (isEmptyRow) {
                    break;
                }

                DepartmentManagerCreateRequest req = new DepartmentManagerCreateRequest();
                req.setFullName(formatter.formatCellValue(currentRow.getCell(0)));
                req.setEmail(formatter.formatCellValue(currentRow.getCell(1)));
                req.setPhone(formatter.formatCellValue(currentRow.getCell(2)));

                Cell dateCell = currentRow.getCell(3);
                if (dateCell != null) {
                    if (dateCell.getCellType() == CellType.NUMERIC && DateUtil.isCellDateFormatted(dateCell)) {
                        req.setDateOfBirth(dateCell.getDateCellValue().toInstant().atZone(ZoneId.systemDefault()).toLocalDateTime());
                    } else if (dateCell.getCellType() == CellType.STRING) {
                        try {
                            String dateStr = dateCell.getStringCellValue();
                            req.setDateOfBirth(java.time.LocalDate.parse(dateStr).atStartOfDay());
                        } catch (Exception e) {
                            req.setDateOfBirth(null);
                        }
                    } else {
                        req.setDateOfBirth(null);
                    }
                } else {
                    req.setDateOfBirth(null);
                }

                String genderStr = formatter.formatCellValue(currentRow.getCell(4));
                try {
                    req.setGender(Gender.valueOf(genderStr.toUpperCase()));
                } catch (Exception e) {
                    req.setGender(null);
                }

                req.setAddress(formatter.formatCellValue(currentRow.getCell(5)));
                req.setEmployeeCode(formatter.formatCellValue(currentRow.getCell(6)));
                req.setDepartmentName(formatter.formatCellValue(currentRow.getCell(7)));
                
                String avatarUrlStr = formatter.formatCellValue(currentRow.getCell(8));
                if (avatarUrlStr != null && !avatarUrlStr.trim().isEmpty()) {
                    req.setAvatarUrl(avatarUrlStr.trim());
                }
                requests.add(req);
                rowNumber++;
                if (rowNumber > 500) {
                    break;
                }
            }
            workbook.close();
            return requests;
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse Excel file: " + e.getMessage());
        }
    }
}
