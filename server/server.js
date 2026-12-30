import express from 'express';
import mongoose from 'mongoose';
import path from 'path';

await mongoose.connect(process.env.MONGO_URI);
const Order = mongoose.model('Order', new mongoose.Schema(
  { table: Number, items: [String], status: { type: Number, default: 0 } },
  { timestamps: true }));

const app = express();
app.use(express.json());

app.get('/api/orders', async (req, res) => {
  const list = await Order.find().sort('createdAt');
  res.json(list.map(o => ({ id: o.id, table: o.table, items: o.items, status: o.status })));
});
app.post('/api/orders', async (req, res) => {
  await Order.create({ table: req.body.table, items: req.body.items });
  res.sendStatus(201);
});
app.patch('/api/orders/:id', async (req, res) => {
  const o = await Order.findById(req.params.id);
  if (!o) return res.sendStatus(404);
  if (o.status < 2) { o.status++; await o.save(); } else await o.deleteOne();
  res.sendStatus(204);
});

const dist = path.join(import.meta.dirname, '../dist');
app.use(express.static(dist));
app.get('/{*page}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
app.listen(process.env.PORT || 4000, () => console.log('Server running'));