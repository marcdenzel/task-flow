import  { Button } from "../components/Button"

function Register(){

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
            <input type="checkbox" name="" id="" />
            Remember Password
            <Button name="Submit"/>
            <Button name="Cancel"/>
    </>
}

export default Register