migrate(
  (app) => {
    try {
      const colBank = app.findCollectionByNameOrId('bank_collections')
      app.truncateCollection(colBank)
    } catch (e) {
      console.log('Failed to truncate bank_collections', e)
    }

    try {
      const colLogs = app.findCollectionByNameOrId('import_logs')
      app.truncateCollection(colLogs)
    } catch (e) {
      console.log('Failed to truncate import_logs', e)
    }
  },
  (app) => {
    // Revert is not possible as data is permanently deleted
  },
)
