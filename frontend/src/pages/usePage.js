import { useEffect, useState } from "react"


export function usePage(name) {
    const paginationName = 'currentPage' + name
    const getCurrentPage = () => Number(localStorage.getItem(paginationName))
    const [currentPage, setCurrentPage] = useState(getCurrentPage())

    useEffect(() => {
        if(!getCurrentPage()) {
            localStorage.setItem(paginationName, 1)
            setCurrentPage(1)
        }
    }, [currentPage])

    const nextPage = () => {
        localStorage.setItem(paginationName, currentPage + 1)
        setCurrentPage(currentPage + 1)
    }

    const prevPage = () => {
        localStorage.setItem(paginationName, currentPage - 1)
        setCurrentPage(currentPage - 1)
    }

    const goToPage = (i) => {
        localStorage.setItem(paginationName, i)
        setCurrentPage(i)
    }

    return {currentPage, nextPage, prevPage, goToPage}
}