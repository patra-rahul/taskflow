document.getElementById('createBtn').addEventListener('click', async ()=>{
    const response = await fetch('/create');

    if(!response.ok){
        const data = await response.json();
        alert(data.message);
        return;
    }

    window.location.href = '/create';
})
