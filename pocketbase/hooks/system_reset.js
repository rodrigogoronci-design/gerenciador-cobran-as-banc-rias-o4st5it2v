routerAdd(
  'POST',
  '/backend/v1/system/reset',
  (e) => {
    let bankRecords = []
    let logRecords = []

    try {
      bankRecords = $app.findRecordsByFilter('bank_collections', "id != ''", '', 10000, 0)
    } catch (_) {}

    try {
      logRecords = $app.findRecordsByFilter('import_logs', "id != ''", '', 10000, 0)
    } catch (_) {}

    $app.runInTransaction((txApp) => {
      for (let i = 0; i < bankRecords.length; i++) {
        txApp.delete(bankRecords[i])
      }
      for (let i = 0; i < logRecords.length; i++) {
        txApp.delete(logRecords[i])
      }
    })

    return e.json(200, { success: true, count: bankRecords.length + logRecords.length })
  },
  $apis.requireAuth(),
)
