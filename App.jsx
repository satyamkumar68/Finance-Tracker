import { FinanceProvider } from './state/FinanceContext'
import FinanceTracker from './FinanceTracker'

function App() {
    return (
        <FinanceProvider>
            <FinanceTracker />
        </FinanceProvider>
    )
}

export default App
