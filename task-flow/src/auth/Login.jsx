import { Button} from '../components/Button.jsx'


function Login(){
    
    return<>
        <label htmlFor="">
            Login
        </label>
        <br />

        <label htmlFor="">
            Username           
        </label>
        <input type="text" />
        <label htmlFor="">
            Password
        </label>
        <input type="password" />

        <Button name="Submit"/>
        <Button name="Cancel"/>
    </>
}

export default Login;