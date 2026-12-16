

import React from 'react'

function UserProfilepage() {
   
    const {user, setUser} = useContext(AuthContext);
    const {showToast} = useToast();

    const [activeTab, setActiveTab] = useState("personal");

    const [profileData,setProfileData] = useState({
        name: "", email: "", phone: "",
        gender: "male", dob:"", address: "", city:"", state: "", country: "", pincode:"",

    });

    const [avatarFile, setAvatarFile ] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [isSavingProfile, setIsSavingProfile ] = useState(false);
    const [profileErrors, setProfileErrors ] = useState({});
    const fileInputRef = useRef(null);
   
    // password change state

    const [passwordData, setPasswordData] = useState({
        current_password: "",
        password: "",
        password_confirmation: "",
    });

    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [passwordErrors, setPasswordErrors] = useState({});

    useEffect(() => {
      if (user) {
        setProfileData({
            name: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
            gender: user.gender || "male",
            dob: user.dob ? user.dob.split("T")[0] : "",
            address: user.address || "",
            city: user.city || "",
            state: user.state || "",
            country: user.country || "United States",
            pincode: user.pincode || "",
        });

      setAvatarPreview(user.avatar_url || user.avatar || null );

      }
    
    
    }, [user]);

    const handleProfileChange = (e) => {
        const {name, value } = e.target;
        setProfileData((prev) => ({ ...prev, [name]: value }));
        if(profileErrors[name]){
            setProfileErrors((prev) => ({...prev, [name]: null }));
        }
    };

    const handleAvatarSelect = (e) => {
        const file = e.target.files[0];
        if(!file) return;

        if(!file.type.startsWith("image/")) {
            showToast("error", "Please select a valid image file (JPEG,PNG,WebP).")
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            showToast("error", "Avatar size showld be under 2MB.");
            return;
        }

        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
    };

    const handleSaveProfile = async (e) => {
        e,preventDefault();
        setProfileErrors({});

        try{
            setIsSavingProfile(true);

            const formData = new FormData();
            Object.keys(profileData).forEach((key) => {
                if (profileData[key] !== null && profileData[key] !== undefined) {
                    formData.append(key, profileData[key]);
                }
            });

            if(avatarFile){
                formData.append("avatar", avatarFile);
            }

            const res = await authService.updateProfile(formData);

            if (res.status && res.user){
                updateUser(res.user);
                showToast("success", "Profile updated successfully");
                setAvatarFile(null);
            } else {
                showToast("error", res.message || "Failed to update profile.");
            }
        } catch (error) {
            console.error("Profile ipdate error", error);
            
        }
    }
    



  return (
    <div>
      
    </div>
  )
}

export default UserProfilepage
