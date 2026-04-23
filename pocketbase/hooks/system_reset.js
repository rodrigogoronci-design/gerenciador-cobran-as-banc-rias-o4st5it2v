routerAdd(
  'POST',
  '/backend/v1/system/reset',
  (e) => {
    let count = 0

    $app.runInTransaction((txApp) => {
      try {
        const bankRecords = txApp.findRecordsByFilter('bank_collections', "id != ''", '', 100000, 0)
        for (let i = 0; i < bankRecords.length; i++) {
          txApp.delete(bankRecords[i])
          count++
        }
      } catch (_) {}

      try {
        const logRecords = txApp.findRecordsByFilter('import_logs', "id != ''", '', 100000, 0)
        for (let i = 0; i < logRecords.length; i++) {
          txApp.delete(logRecords[i])
          count++
        }
      } catch (_) {}
    })

    return e.json(200, { success: true, count })
  },
  $apis.requireAuth(),
)
