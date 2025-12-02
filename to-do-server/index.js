import express from 'express'
import cors from 'cors'
import { PrismaClient } from '@prisma/client'

const app = express()
app.use(cors({ origin: 'http://localhost:5173' })); // allow requests from Vue dev server
app.use(express.json())
const port = 3000
const prisma = new PrismaClient()


app.post('/submit_todo', async(req, res) => {
  try{
    const newTodo = await prisma.toDo.create({data: {item: req.body.item}})
    res.json({id: String((newTodo).id), item: newTodo.item})}
  catch (err) {
    res.status(400).json({error: "Submit Failed"})
  }
})

app.get('/todos', async (req, res) => {
  try {
    const todos = await prisma.toDo.findMany()
    res.json(todos)
  }
  catch (err) {
    res.status(400).json({ error: 'Fetch failed' });
  }
})

app.patch('/todos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const todo = await prisma.toDo.update({
      where: { id: parseInt(id) },
      data: { completed: true },
    });
    res.json({id: String((todo).id), item: todo.item});
  } catch (err) {
    res.status(400).json({ error: 'Update failed' });
  }
});

app.delete('/todos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.toDo.delete({ where: { id: parseInt(id) } });
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: 'Delete failed' });
  }
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
