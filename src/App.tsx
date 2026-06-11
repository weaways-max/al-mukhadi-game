import { Routes, Route } from 'react-router'
import { SocketProvider } from '@/providers/socket'
import Home from './pages/Home'
import Game from './pages/Game'

export default function App() {
  return (
    <SocketProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/game" element={<Game />} />
      </Routes>
    </SocketProvider>
  )
}
