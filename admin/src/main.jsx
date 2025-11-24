// import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {RolesProvider} from "./context/rolesContext.jsx";
import {QueryClientProvider} from "@tanstack/react-query";
import {queryClient} from "./lib/queryClient.js";
import {AuthProvider} from "./context/AuthContext.jsx";


createRoot(document.getElementById('root')).render(

    <QueryClientProvider client={queryClient}>
        <RolesProvider>
            <AuthProvider>
                <App />
            </AuthProvider>
        </RolesProvider>
    </QueryClientProvider>

)
