migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    try {
      app.findAuthRecordByEmail('_pb_users_auth_', 'rodrigogoronci@gmail.com')
    } catch (_) {
      const record = new Record(users)
      record.setEmail('rodrigogoronci@gmail.com')
      record.setPassword('Skip@Pass')
      record.setVerified(true)
      record.set('name', 'Administrador')
      app.save(record)
    }

    const collections = app.findCollectionByNameOrId('bank_collections')

    const seedData = [
      {
        customer_name: 'TechCorp Brasil SA',
        document_number: 'NF-84729',
        amount: 24500.0,
        due_date: '2026-05-15 12:00:00Z',
        status: 'anticipated',
        is_anticipated: true,
      },
      {
        customer_name: 'Comercial Souza Ltda',
        document_number: 'NF-84730',
        amount: 8320.5,
        due_date: '2026-05-02 12:00:00Z',
        status: 'bank_debited',
        is_anticipated: true,
      },
      {
        customer_name: 'Construtora Horizonte',
        document_number: 'NF-84731',
        amount: 15400.0,
        due_date: '2026-05-20 12:00:00Z',
        status: 'pending',
        is_anticipated: false,
      },
      {
        customer_name: 'Mercado do Bairro',
        document_number: 'NF-84732',
        amount: 1250.0,
        due_date: '2026-04-20 12:00:00Z',
        status: 'overdue',
        is_anticipated: false,
      },
      {
        customer_name: 'Lojas Americanas',
        document_number: 'NF-84733',
        amount: 9800.0,
        due_date: '2026-04-25 12:00:00Z',
        status: 'paid',
        is_anticipated: false,
      },
    ]

    for (const data of seedData) {
      try {
        app.findFirstRecordByData('bank_collections', 'document_number', data.document_number)
      } catch (_) {
        const record = new Record(collections)
        Object.entries(data).forEach(([k, v]) => record.set(k, v))
        app.save(record)
      }
    }

    const logs = app.findCollectionByNameOrId('import_logs')
    const logsData = [
      { file_name: 'RETORNO_0423.RET', type: 'retorno', processed_at: '2026-04-23 14:30:00Z' },
      {
        file_name: 'ANTECIPACAO_LOTE.pdf',
        type: 'pdf_anticipation',
        processed_at: '2026-04-20 16:45:00Z',
      },
    ]

    for (const data of logsData) {
      try {
        app.findFirstRecordByData('import_logs', 'file_name', data.file_name)
      } catch (_) {
        const record = new Record(logs)
        Object.entries(data).forEach(([k, v]) => record.set(k, v))
        app.save(record)
      }
    }
  },
  (app) => {},
)
