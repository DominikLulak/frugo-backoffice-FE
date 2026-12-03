export type LocationFormErrors = {
    [key: string]: string
}

type Props = {
    code: string;
    canBeOrdered: boolean;
    terminal: boolean;
}
 export default function useLocationFormValidation({code, canBeOrdered, terminal}:Props){
    const validateForm = ():LocationFormErrors => {
        const errors: LocationFormErrors = {}

        const requiredFields = [
            {key: "code", value: code, label: "Kod pozice"},
            {key: "canBeOrdered", value: canBeOrdered, label: "Lze objednat"},
        ]

        for(const field of requiredFields){
            const isEmpty =
                field.value === null ||
                (typeof field.value === "string" && field.value.trim() === "")
            if(isEmpty){
                errors[field.key] = `${field.label} musi byt vyplnen`
            }
        }
        if(terminal && canBeOrdered){
            errors.terminal = "Koncová lokace nemůže být současně objednatelná"
        }
        return errors
    }
     return{validateForm}
 }
