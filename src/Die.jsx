export default function Die(props){
    const style = {
        backgroundColor: props.isHeld? "#59E391":"#fff"
    }
    return (
        <button 
            style={style}
            onClick={props.hold}
            aria-pressed={props.isHeld}
            aria-label={`Die with value ${props.value}, 
            ${props.isHeld ? "held" : "not held"}`}
        >{props.value}</button>
    )
}