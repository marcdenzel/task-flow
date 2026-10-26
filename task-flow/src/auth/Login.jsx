import { Button} from '../components/Button.jsx'


function Login(){
    
    return<>
        <label htmlFor="">
            Login
        </label>
        <input type="text" />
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

    </>
}

export default Login;