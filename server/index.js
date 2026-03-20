const express = require('express')
const fs = require('fs')
const path = require('path')

const app = express()
const PORT = process.env.PORT || 3001
const DB_PATH = path.join(__dirname, 'db.json')

app.use(express.json())

function readDb() {
  const raw = fs.readFileSync(DB_PATH, 'utf8')

  return JSON.parse(raw)
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8')
}

// Для получения списка заявок
app.get('/api/applications', (req, res) => {
  try {
    const db = readDb()

    res.json(db.applications || [])
  } catch (e) {
    res.status(500).json({ message: 'Не удалось прочитать данные' })
  }
})

// Для получения одной заявки по id
app.get('/api/applications/:id', (req, res) => {
  try {
    const id = Number(req.params.id)

    if (Number.isNaN(id)) {
      return res.status(400).json({ message: 'Некорректный id' })
    }
    const db = readDb()
    const list = db.applications || []
    const item = list.find((a) => a.id === id)

    if (!item) {
      return res.status(404).json({ message: 'Заявка не найдена' })
    }

    res.json(item)
  } catch (e) {
    res.status(500).json({ message: 'Не удалось прочитать данные' })
  }
})

// Для создания/обновления заявки
app.post('/api/applications', (req, res) => {
  try {
    const body = req.body || {}
    const hasId = body.id !== undefined && body.id !== null

    if (hasId) {
      const id = Number(body.id)

      if (Number.isNaN(id)) {
        return res.status(400).json({ message: 'Некорректный id' })
      }
      const db = readDb()
      const list = db.applications || []
      const idx = list.findIndex((a) => a.id === id)

      if (idx === -1) {
        return res.status(404).json({ message: 'Заявка не найдена' })
      }

      const allowed = ['partnerName', 'phone', 'city', 'status', 'comment']
      const next = { ...list[idx] }

      for (const key of allowed) {
        if (body[key] !== undefined) next[key] = body[key]
      }

      list[idx] = next
      db.applications = list
      writeDb(db)
      return res.json(next)
    }

    const partnerName = typeof body.partnerName === 'string' ? body.partnerName.trim() : ''
    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    const city = typeof body.city === 'string' ? body.city.trim() : ''

    if (!partnerName || !phone || !city) {
      return res.status(400).json({
        message: 'Укажите partnerName, phone и city',
      })
    }

    const db = readDb()
    const list = db.applications || []
    const maxId = list.reduce((m, a) => Math.max(m, Number(a.id) || 0), 0)
    const id = maxId + 1
    const status =
      typeof body.status === 'string' && body.status.trim()
        ? body.status.trim()
        : 'новая'
    const comment =
      typeof body.comment === 'string' ? body.comment : ''

    const created = {
      id,
      partnerName,
      phone,
      city,
      status,
      comment,
      createdAt: new Date().toISOString(),
    }

    list.push(created)
    db.applications = list
    writeDb(db)
    res.status(201).json(created)
  } catch (e) {
    res.status(500).json({ message: 'Не удалось сохранить данные' })
  }
})

// Для удаления заявки по id
app.delete('/api/applications/:id', (req, res) => {
  try {
    const id = Number(req.params.id)

    if (Number.isNaN(id)) {
      return res.status(400).json({ message: 'Некорректный id' })
    }
    const db = readDb()
    const list = db.applications || []
    const idx = list.findIndex((a) => a.id === id)

    if (idx === -1) {
      return res.status(404).json({ message: 'Заявка не найдена' })
    }

    const [removed] = list.splice(idx, 1)

    db.applications = list
    writeDb(db)
    res.json(removed)
  } catch (e) {
    res.status(500).json({ message: 'Не удалось сохранить данные' })
  }
})

app.listen(PORT, () => {
  console.log(`API: http://localhost:${PORT}`)
})
