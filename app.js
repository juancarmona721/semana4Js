// Aquí pongo la dirección de mi servidor (el json-server)
const API_URL = 'http://localhost:3000/tasks';

// Aquí me traigo todas las cosas del HTML para poder usarlas en JavaScript
const inputTask = document.querySelector('#inputTaskName');
const inputDate = document.querySelector('#inputDate');
const buttonAdder = document.querySelector('#buttonAdd'); // Este es el botón que cambia de texto
const bodyTable = document.querySelector('#bodyTable');
const form = document.querySelector('#formTask');

// Esta variable la uso para saber qué estoy haciendo:
// Si está en null, es que voy a crear una tarea nueva.
// Si tiene un ID guardado, es que voy a editar esa tarea.
let editingId = null;

// Esta función se encarga de dibujar una fila en la tabla con los datos que le pase
const renderRow = (task) => {
    // Creo la fila
    const row = document.createElement('tr');
    
    // Creo la celda del nombre
    const tdTask = document.createElement('td');
    tdTask.innerText = task.name;
    
    // Creo la celda de la fecha
    const tdDate = document.createElement('td');
    tdDate.innerText = task.date;

    // Creo la celda donde van los botones
    const tdAction = document.createElement('td');
    
    // --- BOTÓN EDITAR ---
    const btnEdit = document.createElement('button');
    btnEdit.innerText = 'Editar';
    btnEdit.className = 'btn btn-warning mx-2'; // Le pongo color amarillo y un espacio

    // Cuando le doy click a Editar:
    btnEdit.addEventListener('click', () => {
        // 1. Subo los datos de la fila a los inputs de arriba
        inputTask.value = task.name;
        inputDate.value = task.date;
        
        // 2. Guardo el ID para saber cuál estoy modificando
        editingId = task.id;
        
        // 3. Cambio el botón principal para que diga "Actualizar" y se ponga verde
        buttonAdder.innerText = 'Actualizar';
        buttonAdder.className = 'btn btn-success';
    });

    // --- BOTÓN ELIMINAR ---
    const btnDelete = document.createElement('button');
    btnDelete.innerText = 'Eliminar';
    btnDelete.className = 'btn btn-danger'; // Le pongo color rojo

    // Cuando le doy click a Eliminar:
    btnDelete.addEventListener('click', async () => {
        // Pregunto primero si está seguro
        const confirmDelete = confirm('¿Seguro que quieres borrar?');
        if (confirmDelete) {
            try {
                // Le digo al servidor que borre esa tarea por su ID
                await fetch(`${API_URL}/${task.id}`, { method: 'DELETE' });
                
                // Si justo estaba editando esa tarea que borré, limpio el formulario para que no se dañe nada
                if(editingId == task.id) {
                    editingId = null;
                    buttonAdder.innerText = 'Agregar';
                    buttonAdder.className = 'btn btn-primary';
                    inputTask.value = '';
                    inputDate.value = '';
                }
                
                // La borro de la pantalla
                row.remove();
            } catch (error) {
                console.error(error);
                alert('Hubo un error al borrar');
            }
        }
    });

    // Meto los botones en la celda
    tdAction.appendChild(btnEdit);
    tdAction.appendChild(btnDelete);
    
    // Meto las celdas en la fila
    row.appendChild(tdTask);
    row.appendChild(tdDate);
    row.appendChild(tdAction);
    
    // Meto la fila en la tabla
    bodyTable.appendChild(row);
}

// Esta función va al servidor, trae la lista de tareas y las muestra
const getTasks = async () => {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();
        
        // Limpio la tabla antes de pintar para que no se repitan
        bodyTable.innerHTML = '';
        
        // Recorro la lista y dibujo cada tarea
        tasks.forEach(task => renderRow(task));
    } catch (error) {
        console.error(error);
    }
}

// Apenas cargue la página, llamo a la función para ver las tareas
document.addEventListener('DOMContentLoaded', getTasks);

// Aquí controlo qué pasa cuando envío el formulario
form.addEventListener('submit', async (e) => {
    e.preventDefault(); // Para que no recargue la página

    // Reviso que no estén vacíos los campos
    if (inputTask.value != "" && inputDate.value != "") {
        
        // Guardo los datos en un objeto
        const dataTask = {
            name: inputTask.value,
            date: inputDate.value
        };

        try {
            // Aquí decido: ¿Estoy editando o creando?
            if (editingId) {
                // SI HAY UN ID GUARDADO -> Estoy EDITANDO
                await fetch(`${API_URL}/${editingId}`, {
                    method: 'PUT', // Uso PUT para actualizar
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dataTask)
                });
                
                // Ya terminé de editar, así que reinicio todo a como estaba antes
                editingId = null;
                buttonAdder.innerText = 'Agregar';
                buttonAdder.className = 'btn btn-primary';
                
                // Vuelvo a cargar la lista para ver el cambio
                await getTasks(); 

            } else {
                // SI NO HAY ID -> Estoy CREANDO una nueva
                const response = await fetch(API_URL, {
                    method: 'POST', // Uso POST para crear
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dataTask)
                });

                if (response.ok) {
                    // Si se creó bien, la pinto en la tabla de una vez
                    const taskCreated = await response.json();
                    renderRow(taskCreated);
                }
            }

            // Limpio los campos para escribir otra cosa
            inputTask.value = '';
            inputDate.value = '';

        } catch (error) {
            console.error(error);
            alert('Algo salió mal');
        }

    } else {
        alert('¡Llene todos los campos!');
    }
});