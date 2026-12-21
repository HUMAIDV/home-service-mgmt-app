import { ThreeDot } from 'react-loading-indicators'

function Loader() {
    return (
        <div data-testid="loader" className='fixed inset-0 z-1000 flex justify-center items-center bg-black/10 backdrop-blur'>
            <ThreeDot variant="bounce" color="#0c0c0c" size="medium" text="" textColor="" />
        </div>
    )
}

export default Loader