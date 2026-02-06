/**
 * Google Apps Script cho form chọn số 1-99 → ghi vào Google Sheet
 *
 * Cách dùng:
 * 1. Tạo Google Sheet mới (hoặc dùng sheet có sẵn)
 * 2. Trong sheet: menu Extensions → Apps Script
 * 3. Xóa code mặc định, dán toàn bộ file này vào
 * 4. Đặt tên sheet dữ liệu là "Data" (hoặc sửa SHEET_NAME bên dưới)
 * 5. Deploy: Deploy → New deployment → Loại "Web app"
 *    - Execute as: Me
 *    - Who has access: Anyone (để trang web bên ngoài gọi được)
 * 6. Copy URL deployment (dạng .../exec) vào file .env: VITE_GOOGLE_SCRIPT_URL=...
 */

const SHEET_NAME = 'Data'

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  let sheet = ss.getSheetByName(SHEET_NAME)
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME)
    sheet.appendRow(['Tên', 'Số', 'Thời gian', 'Team'])
    sheet.getRange('A1:D1').setFontWeight('bold')
  }
  return sheet
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'get'
  let result = { ok: false, error: 'Unknown action', data: [] }

  if (action === 'get') {
    try {
      const sheet = getSheet()
      const lastRow = sheet.getLastRow()
      const data = []
      if (lastRow >= 2) {
        // Read 4 columns: Name, Number, Time, Team
        const rows = sheet.getRange(2, 1, lastRow, 4).getValues()
        rows.forEach(function (row) {
          const name = String(row[0] || '').trim()
          const num = parseInt(row[1], 10)
          const team = String(row[3] || '').trim() // Team is now at index 3 (Column D)
          if (name && !isNaN(num)) {
            data.push({ name: name, number: num, team: team })
          }
        })
      }
      result = { ok: true, data: data }
    } catch (err) {
      result.error = err.message || 'Lỗi đọc dữ liệu'
    }
  }

  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON)
}

function doPost(e) {
  let result = { ok: false, error: '', data: [] }

  try {
    const body = e.postData && e.postData.contents ? JSON.parse(e.postData.contents) : {}
    const name = String(body.name || '').trim()
    const team = String(body.team || '').trim()
    let number = parseInt(body.number, 10)

    if (!name) {
      result.error = 'Vui lòng nhập tên.'
      return output(result)
    }
    if (!team) {
        result.error = 'Vui lòng nhập tên team.'
        return output(result)
    }
    if (isNaN(number) || number < 1 || number > 99) {
      result.error = 'Số phải từ 1 đến 99.'
      return output(result)
    }

    const sheet = getSheet()
    const lastRow = sheet.getLastRow()
    const takenNumbers = new Set()
    const namesUsed = new Set()

    if (lastRow >= 2) {
      const rows = sheet.getRange(2, 1, lastRow, 2).getValues()
      rows.forEach(function (row) {
        takenNumbers.add(parseInt(row[1], 10))
        namesUsed.add(String(row[0] || '').trim().toLowerCase())
      })
    }

    if (namesUsed.has(name.toLowerCase())) {
      result.error = 'Tên này đã chọn số rồi. Mỗi người chỉ được chọn một số.'
      return output(result)
    }
    if (takenNumbers.has(number)) {
      result.error = 'Số này đã được chọn. Vui lòng chọn số khác.'
      return output(result)
    }

    // Append: Name, Number, Time, Team
    sheet.appendRow([name, number, new Date(), team])
    
    const newLastRow = sheet.getLastRow()
    // Read updated data to return
    const allRows = sheet.getRange(2, 1, newLastRow, 4).getValues()
    const data = allRows.map(function (row) {
      return { 
        name: String(row[0] || '').trim(), 
        number: parseInt(row[1], 10),
        team: String(row[3] || '').trim()
      }
    })
    result = { ok: true, data: data }
  } catch (err) {
    result.error = err.message || 'Lỗi ghi dữ liệu'
  }

  return output(result)
}

function output(result) {
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON)
}
