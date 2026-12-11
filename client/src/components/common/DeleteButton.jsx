import { useNavigate, useParams } from "react-router-dom";
import { useServices } from "../../hooks/useServices";
import { useServiceRequests } from "../../hooks/useServiceRequest";
import { FaRegTrashAlt, FaTrashAlt } from "react-icons/fa";

function DeleteButton({onDelete, id}) {

    const hd = ()=>{
        const cf = confirm("Are you sure you want to delete")
        if(!cf){
            return;
        }
        onDelete(id)
    }

    return (
        <div>
            <button
            data-testid="delete-btn"
                type="button"
                onClick={hd}
                className="btn border-2 px-3 border-red-500 bg-white text-red-500 hover:opacity-80"
            >
                <FaRegTrashAlt />
            </button>
        </div>
    )
}

export default DeleteButton;
