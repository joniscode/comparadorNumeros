class StyledNumberDialog {
    constructor({ modal, form, input, step, label, error, cancelButton }) {
        this.modal = modal;
        this.form = form;
        this.input = input;
        this.step = step;
        this.label = label;
        this.error = error;
        this.cancelButton = cancelButton;
        this.resolveInput = null;

        this.form.addEventListener("submit", (event) => this.handleSubmit(event));
        this.cancelButton.addEventListener("click", () => this.close(null));
    }

    askNumber(position, total) {
        this.step.textContent = `Numero ${position} de ${total}`;
        this.label.textContent = `Ingresa el numero ${position}`;
        this.input.value = "";
        this.error.textContent = "";
        this.modal.classList.add("is-open");
        this.modal.setAttribute("aria-hidden", "false");
        this.input.focus();

        return new Promise((resolve) => {
            this.resolveInput = resolve;
        });
    }

    handleSubmit(event) {
        event.preventDefault();

        const value = this.input.value;
        const number = Number(value);

        if (value.trim() === "" || Number.isNaN(number)) {
            this.error.textContent = "Debes ingresar solo numeros validos.";
            this.input.focus();
            return;
        }

        this.close(number);
    }

    close(value) {
        this.modal.classList.remove("is-open");
        this.modal.setAttribute("aria-hidden", "true");

        if (this.resolveInput) {
            this.resolveInput(value);
            this.resolveInput = null;
        }
    }
}

class NumberExercise {
    constructor({ fields, dialog }) {
        this.fields = fields;
        this.dialog = dialog;
    }

    printResults({ enteredNumbers, descendingNumbers, ascendingNumbers, message }) {
        this.fields.enteredNumbers.textContent = enteredNumbers.join(", ");
        this.fields.descendingNumbers.textContent = descendingNumbers.join(", ");
        this.fields.ascendingNumbers.textContent = ascendingNumbers.join(", ");
        this.fields.analysisMessage.textContent = message;
        this.fields.analysisCard.hidden = message === "";

        console.log("Numeros ingresados:", enteredNumbers);
        console.log("Mayor a menor:", descendingNumbers);
        console.log("Menor a mayor:", ascendingNumbers);

        if (message !== "") {
            console.log("Analisis:", message);
        }
    }
}

class NumberSorterExercise extends NumberExercise {
    #quantity = 3;

    async start() {
        try {
            const numbers = await this.#getNumbers();

            if (numbers.length === 0) {
                throw new Error("El usuario cancelo el ingreso de datos.");
            }

            const result = this.#analyzeNumbers(numbers);

            this.printResults(result);
        } catch (error) {
            this.fields.analysisMessage.textContent = error.message;
            this.fields.analysisCard.hidden = false;
            console.warn(error.message);
        }
    }

    async #getNumbers() {
        const numbers = [];

        for (let index = 0; index < this.#quantity; index += 1) {
            const number = await this.dialog.askNumber(index + 1, this.#quantity);

            if (number === null) {
                return [];
            }

            numbers.push(number);
        }

        return numbers;
    }

    #analyzeNumbers(numbers) {
        const descendingNumbers = [...numbers].sort((first, second) => second - first);
        const ascendingNumbers = [...numbers].sort((first, second) => first - second);
        const [mayor, centro, menor] = descendingNumbers;
        const allNumbersAreEqual = new Set(numbers).size === 1;

        const message = allNumbersAreEqual ? "Los tres numeros son iguales." : "";

        console.log(`Mayor: ${mayor}. Centro: ${centro}. Menor: ${menor}.`);

        return {
            enteredNumbers: numbers,
            descendingNumbers,
            ascendingNumbers,
            message,
        };
    }
}

const fields = {
    enteredNumbers: document.getElementById("enteredNumbers"),
    descendingNumbers: document.getElementById("descendingNumbers"),
    ascendingNumbers: document.getElementById("ascendingNumbers"),
    analysisCard: document.getElementById("analysisCard"),
    analysisMessage: document.getElementById("analysisMessage"),
};

const dialog = new StyledNumberDialog({
    modal: document.getElementById("numberModal"),
    form: document.getElementById("numberForm"),
    input: document.getElementById("numberInput"),
    step: document.getElementById("numberStep"),
    label: document.getElementById("numberLabel"),
    error: document.getElementById("numberError"),
    cancelButton: document.getElementById("cancelButton"),
});

const exercise = new NumberSorterExercise({ fields, dialog });
const startButton = document.getElementById("startButton");

startButton.addEventListener("click", () => exercise.start());
