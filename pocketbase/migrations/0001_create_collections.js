migrate(
  (app) => {
    const bankCollections = new Collection({
      name: 'bank_collections',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'customer_name', type: 'text', required: true },
        { name: 'document_number', type: 'text', required: true },
        { name: 'amount', type: 'number', required: true },
        { name: 'due_date', type: 'date', required: true },
        {
          name: 'status',
          type: 'select',
          values: ['pending', 'paid', 'overdue', 'anticipated', 'bank_debited'],
          required: true,
          maxSelect: 1,
        },
        { name: 'is_anticipated', type: 'bool' },
        { name: 'anticipation_fee', type: 'number' },
        { name: 'anticipation_interest', type: 'number' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX idx_bank_collections_document_number ON bank_collections (document_number)',
      ],
    })
    app.save(bankCollections)

    const importLogs = new Collection({
      name: 'import_logs',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'file_name', type: 'text', required: true },
        {
          name: 'type',
          type: 'select',
          values: ['remessa', 'retorno', 'pdf_anticipation'],
          required: true,
          maxSelect: 1,
        },
        { name: 'processed_at', type: 'date' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(importLogs)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('bank_collections'))
    app.delete(app.findCollectionByNameOrId('import_logs'))
  },
)
