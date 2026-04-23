migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('bank_collections')
    if (!col.fields.getByName('source_file')) {
      col.fields.add(new TextField({ name: 'source_file' }))
    }
    app.save(col)
  },
  (app) => {
    const col = app.findCollectionByNameOrId('bank_collections')
    col.fields.removeByName('source_file')
    app.save(col)
  },
)
