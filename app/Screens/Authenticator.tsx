import { useState } from 'react';
import { Alert } from 'react-native';
import ApiService from '../ApiService';
import { useAuthContext } from '../AuthContext';

export const useLoginAuthenticator = () => {
    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { setToken } = useAuthContext();

    const handleLogin = async () => {
        let isValid = true;

        if (!email) {
            isValid = false
            Alert.alert("Error", "Please enter an email");
            return;
        }

        if (!email.includes('@') || !email.includes('.')) {
            setEmailError('Give a proper email.');
            isValid = false;
        } else {
            setEmailError('');
        }

        try {
            if (isValid) {
                setIsLoading(true);
                const data = await ApiService.login(email);
                if (data.token) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    await setToken(data.token, data.email);
                } else {
                    console.log("Login failed");
                }
            }
        } catch (error: any) {
            Alert.alert("Error", error.response?.data?.error || "Could not connect to server");
        } finally {
            if (isValid) setIsLoading(false);
        }
    };

    return {
        email,
        setEmail,
        emailError,
        setEmailError,
        isLoading,
        handleLogin,
    };
};


export const useCheckoutAuthenticator = () => {
    const [address, setAddress] = useState('');
    const [addressErr, setAddressErr] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [deliveryMethod, setDeliveryMethod] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState(0);
    const [checkoutState, setCheckoutState] = useState(0);
    const [pin, setPin] = useState("");
    const [cardName, setCardName] = useState("");
    const [expiryDate, setExpiryDate] = useState("");
    const [cvv, setCvv] = useState("");
    const [pinErr, setPinErr] = useState("");
    const [cardNameErr, setCardNameErr] = useState("");
    const [expiryDateErr, setExpiryDateErr] = useState("");
    const [cvvErr, setCvvErr] = useState("");

    const { email } = useAuthContext();

    const handleCheckout = () => {
        if (checkoutState === 0) {
            if (!address.trim()) {
                setAddressErr('Please input your address');
                return;
            }
            setAddressErr('');
            setCheckoutState(1);
            return;
        }

        if (checkoutState === 1) {
            if (!pin.trim() || pin.length != 4 || isNaN(Number(pin))) {
                setPinErr('Please provide a valid PIN.');
                setCvvErr('');
                setCardNameErr('');
                setExpiryDateErr('')
                return;
            }
            if (!cardName.trim()) {
                setCardNameErr('Please input your card name');
                setPinErr('');
                setCvvErr('');
                setExpiryDateErr('');
                return;
            }
            if (!expiryDate.trim()) {
                setExpiryDateErr('Please input your expiry date');
                setPinErr('');
                setCvvErr('');
                setCardNameErr('');
                return;
            }
            if (!cvv.trim() || cvv.length != 3 || isNaN(Number(cvv))) {
                setCvvErr('Please provide a valid CVV.');
                setPinErr('');
                setCardNameErr('');
                setExpiryDateErr('');
                return;
            }
            setPinErr('');
            setCvvErr('');
            setCardNameErr('');
            setExpiryDateErr('');
            setCheckoutState(1);
            return;
        }
    };

    return {
        email: email ?? '',
        address,
        setAddress,
        addressErr,
        isLoading,
        deliveryMethod,
        setDeliveryMethod,
        paymentMethod,
        setPaymentMethod,
        checkoutState,
        setCheckoutState,
        handleCheckout,
        pin,
        setPin,
        cardName,
        setCardName,
        expiryDate,
        setExpiryDate,
        cvv,
        setCvv,
        pinErr,
        cardNameErr,
        expiryDateErr,
        cvvErr,
    };
};
